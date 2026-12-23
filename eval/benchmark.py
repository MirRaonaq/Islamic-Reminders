"""Compare retrieval and abstention on a fixed, labeled reminder corpus."""

import argparse
import json
import os
from collections import Counter
from dataclasses import dataclass
from math import inf, nextafter
from pathlib import Path
from statistics import mean
from time import perf_counter

ROOT = Path(__file__).resolve().parents[1]
LOCAL_MODEL = "Xenova/all-MiniLM-L6-v2"
LOCAL_REVISION = "751bff37182d3f1213fa05d7196b954e230abad9"
OPENAI_MODEL = "text-embedding-3-small"


@dataclass(frozen=True)
class Query:
    id: str
    split: str
    query: str
    expected_ids: frozenset[str]
    should_refuse: bool


@dataclass(frozen=True)
class Result:
    query: Query
    ranking: tuple[str, ...]
    similarity: float
    latency_ms: float = 0.0


def load_corpus(content: Path) -> dict[str, str]:
    categories = {
        row["id"]: row["title"]
        for row in json.loads((content / "categories.json").read_text(encoding="utf-8"))
    }
    documents = {}
    for path in sorted((content / "reminders").glob("*.json")):
        for row in json.loads(path.read_text(encoding="utf-8")):
            reminder_id = row["id"]
            if reminder_id in documents:
                raise ValueError(f"{path}: duplicate reminder ID {reminder_id!r}")
            fields = [
                row["title"],
                categories[row["categoryId"]],
                row.get("translation"),
                *row.get("etiquette", []),
                row.get("notes"),
            ]
            documents[reminder_id] = "\n".join(field for field in fields if field)
    if not documents:
        raise ValueError(f"{content}: no reminders found")
    return documents


def load_queries(path: Path, corpus: dict[str, str]) -> list[Query]:
    queries = []
    seen_ids: set[str] = set()
    seen_texts: set[str] = set()
    with path.open(encoding="utf-8") as lines:
        for line_no, line in enumerate(lines, start=1):
            try:
                row = json.loads(line)
                if not isinstance(row, dict) or set(row) != {
                    "id", "split", "query", "expected_ids", "should_refuse",
                }:
                    raise ValueError("unexpected query fields")
                query_id, text, split = row["id"], row["query"], row["split"]
                expected, refuse = row["expected_ids"], row["should_refuse"]
                if (
                    not isinstance(query_id, str)
                    or not query_id.strip()
                    or query_id in seen_ids
                ):
                    raise ValueError("empty, invalid or duplicate query ID")
                if not isinstance(text, str) or not text.strip():
                    raise ValueError("query must be nonempty text")
                normalized = " ".join(text.casefold().split())
                if normalized in seen_texts:
                    raise ValueError("duplicate query text")
                if split not in ("dev", "test") or type(refuse) is not bool:
                    raise ValueError("invalid split or refusal flag")
                if not isinstance(expected, list) or not all(
                    isinstance(item, str) for item in expected
                ):
                    raise ValueError("expected_ids must be a list of reminder IDs")
                labels = frozenset(expected)
                if len(labels) != len(expected) or labels - corpus.keys():
                    raise ValueError(f"duplicate or unknown reminder IDs: {expected!r}")
                if refuse != (not labels):
                    raise ValueError("expected_ids must be empty exactly when should_refuse is true")
            except ValueError as exc:
                raise ValueError(f"{path}:{line_no}: {exc}") from exc
            seen_ids.add(query_id)
            seen_texts.add(normalized)
            queries.append(Query(query_id, split, text, labels, refuse))
    for split in ("dev", "test"):
        if {q.should_refuse for q in queries if q.split == split} != {False, True}:
            raise ValueError(f"{path}: both label classes required in {split}")
    return queries


def ranking_metrics(results: list[Result]) -> dict[str, float]:
    rows = []
    for result in results:
        relevant = result.query.expected_ids
        if not relevant:
            continue
        ranks = [i for i, doc_id in enumerate(result.ranking, 1) if doc_id in relevant]
        top_three = sum(rank <= 3 for rank in ranks)
        first = ranks[0] if ranks else None
        rows.append((first == 1, top_three > 0, top_three / len(relevant), 1 / first if first else 0))
    names = ("hit_at_1", "hit_at_3", "recall_at_3", "mrr")
    return dict(zip(names, map(mean, zip(*rows)), strict=True))


def refusal_metrics(results: list[Result], threshold: float) -> dict:
    tp = fp = fn = tn = 0
    for result in results:
        predicted_refusal = result.similarity <= threshold
        if result.query.should_refuse:
            tp += predicted_refusal
            fn += not predicted_refusal
        else:
            fp += predicted_refusal
            tn += not predicted_refusal
    return {
        "precision": tp / (tp + fp) if tp + fp else 0.0,
        "recall": tp / (tp + fn),
        "f1": 2 * tp / (2 * tp + fp + fn),
        "tp": tp, "fp": fp, "fn": fn, "tn": tn,
    }


def choose_threshold(dev: list[Result]) -> float:
    if {result.query.split for result in dev} != {"dev"}:
        raise ValueError("threshold calibration requires dev results only")
    scores = sorted({result.similarity for result in dev})
    candidates = [
        nextafter(scores[0], -inf),
        *((a + b) / 2 for a, b in zip(scores, scores[1:])),
        scores[-1],
    ]

    def objective(threshold):
        metrics = refusal_metrics(dev, threshold)
        return metrics["f1"], metrics["precision"], -threshold

    return max(candidates, key=objective)


def evaluate(embeddings, corpus, queries, collection_name):
    import chromadb
    import numpy as np
    from chromadb.config import Settings
    from langchain_chroma import Chroma

    client = chromadb.EphemeralClient(settings=Settings(anonymized_telemetry=False))
    store = Chroma(
        client=client,
        collection_name=collection_name,
        embedding_function=embeddings,
        collection_configuration={"hnsw": {"space": "cosine"}},
    )
    ids = list(corpus)
    store.add_texts(list(corpus.values()), ids=ids, metadatas=[{"id": key} for key in ids])
    stored = store.get(include=["embeddings"])
    vectors = np.asarray(stored["embeddings"], dtype="<f4")
    ids_json = json.dumps(stored["ids"], separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    store.similarity_search_with_score("A moment in everyday life", k=len(ids))

    groups = {}
    for split in ("dev", "test"):
        results = []
        for query in (q for q in queries if q.split == split):
            start = perf_counter()
            neighbors = store.similarity_search_with_score(query.query, k=len(ids))
            elapsed = (perf_counter() - start) * 1000
            ranking = tuple(doc.metadata["id"] for doc, _ in neighbors)
            if len(ranking) != len(ids):
                raise RuntimeError(f"{query.id}: Chroma did not return a full ranking")
            results.append(Result(query, ranking, 1.0 - neighbors[0][1], elapsed))
        if split == "dev":
            threshold = choose_threshold(results)
        groups[split] = {
            "ranking": ranking_metrics(results),
            "refusal": refusal_metrics(results, threshold),
            "latency_ms": {
                "p50": float(np.percentile([r.latency_ms for r in results], 50)),
                "p95": float(np.percentile([r.latency_ms for r in results], 95)),
            },
            "failures": [
                {
                    "id": r.query.id, "query": r.query.query,
                    "expected_ids": sorted(r.query.expected_ids), "top_3": r.ranking[:3],
                    "score": r.similarity, "refused": r.similarity <= threshold,
                }
                for r in results
                if (r.similarity <= threshold) != r.query.should_refuse
                or (not r.query.should_refuse and r.ranking[0] not in r.query.expected_ids)
            ],
        }
    return {
        "threshold": threshold,
        "dimensions": int(vectors.shape[1]),
        "portable_index_bytes": vectors.nbytes + len(ids_json),
        **groups,
    }


def local_embeddings():
    import numpy as np
    import onnxruntime as ort
    from huggingface_hub import hf_hub_download
    from langchain_core.embeddings import Embeddings
    from tokenizers import Tokenizer

    model_path, tokenizer_path = (
        Path(hf_hub_download(LOCAL_MODEL, name, revision=LOCAL_REVISION))
        for name in ("onnx/model_quantized.onnx", "tokenizer.json")
    )
    tokenizer = Tokenizer.from_file(str(tokenizer_path))
    tokenizer.enable_truncation(max_length=256)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1
    session = ort.InferenceSession(str(model_path), options, providers=["CPUExecutionProvider"])
    inputs = {item.name for item in session.get_inputs()}

    class MiniLMEmbeddings(Embeddings):
        def embed_documents(self, texts: list[str]) -> list[list[float]]:
            return [self.embed_query(text) for text in texts]

        def embed_query(self, text: str) -> list[float]:
            tokens = tokenizer.encode(text)
            feed = {
                name: np.asarray([values], dtype=np.int64)
                for name, values in {
                    "input_ids": tokens.ids,
                    "attention_mask": tokens.attention_mask,
                    "token_type_ids": tokens.type_ids,
                }.items()
                if name in inputs
            }
            hidden = session.run(["last_hidden_state"], feed)[0][0]
            mask = np.asarray(tokens.attention_mask, dtype=np.float32)
            pooled = (hidden * mask[:, None]).sum(axis=0) / mask.sum()
            return (pooled / np.linalg.norm(pooled)).tolist()

    return MiniLMEmbeddings(), {
        "revision": LOCAL_REVISION,
        "onnx_bytes": model_path.stat().st_size,
        "tokenizer_bytes": tokenizer_path.stat().st_size,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", choices=("all", "local", "openai"), default="all")
    parser.add_argument("--validate-only", action="store_true", help="check corpus and labels without loading models")
    args = parser.parse_args()
    corpus = load_corpus(ROOT / "content")
    queries = load_queries(ROOT / "eval" / "queries.jsonl", corpus)
    report = {
        "reminders": len(corpus),
        "splits": {
            split: dict(Counter("refuse" if q.should_refuse else "in_scope" for q in queries if q.split == split))
            for split in ("dev", "test")
        },
        "models": {},
    }
    if not args.validate_only:
        if args.model in ("all", "local"):
            embeddings, metadata = local_embeddings()
            report["models"][LOCAL_MODEL] = {
                **metadata, **evaluate(embeddings, corpus, queries, "local-eval"),
            }
        if args.model in ("all", "openai"):
            if os.getenv("OPENAI_API_KEY"):
                from langchain_openai import OpenAIEmbeddings

                report["models"][OPENAI_MODEL] = evaluate(
                    OpenAIEmbeddings(model=OPENAI_MODEL), corpus, queries, "openai-eval",
                )
            else:
                report["models"][OPENAI_MODEL] = {"pending": "OPENAI_API_KEY not set"}
    print(json.dumps(report, indent=2, ensure_ascii=True))


if __name__ == "__main__":
    main()
