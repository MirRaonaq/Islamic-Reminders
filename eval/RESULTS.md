# Ask tab retrieval evaluation

This benchmark retrieves existing reminder IDs. It does not generate religious
text, edit reminder content, or add anything to the PWA.

**Recommendation:** Prototype quantized MiniLM for offline ranking. Keep
`0.4166218042373657` as the reproducible dev-calibrated baseline, not a shipping
threshold. It found a relevant reminder in the top three for 62 of 64 in-scope
test queries, but a single similarity cutoff did not reliably tell whether the
requested reminder exists in the corpus. OpenAI is pending, so this is not a
head-to-head win.

## Dataset

[`queries.jsonl`](queries.jsonl) contains 120 hand-written English prompts.
They include situational paraphrases, casual wording, typos, and 22 prompts
with more than one expected reminder. An empty `expected_ids` list with
`should_refuse: true` means the specific request is not covered by this corpus;
it is not a claim that no such reminder exists anywhere. Refusal examples
include exam- or interview-specific requests and near misses that ask for
unsupported details of otherwise covered situations.

| Split | In scope | Should refuse | Total |
| ----- | -------: | ------------: | ----: |
| Dev   |       32 |             8 |    40 |
| Test  |       64 |            16 |    80 |

The in-scope labels cover all 26 reminders. Dev and test each cover six
different categories; their expected reminder IDs do not overlap. Both splits
search the same complete corpus. Related paraphrases and contrasts stay in
one split where possible. Squad QA reviewed all labels before scoring and
confirmed corrections to a split overlap and ambiguous phrasing.

## Method

The corpus is the 26 reminders in `content/` on `main` at
`811dc429967b6e8dc00b7f37bd3dd549a4a2523b`. Each document joins its title,
category title, English translation, etiquette steps, and notes. Arabic,
transliteration, and structured source fields are not embedded. Sources remain
on the original reminders; the index points to them by ID.

Both backends use LangChain's embedding interface and ChromaDB cosine distance,
converted to similarity as `1 − distance`. The offline candidate is
[`Xenova/all-MiniLM-L6-v2`](https://huggingface.co/Xenova/all-MiniLM-L6-v2)
(384 dimensions). Python runs the same revision-pinned quantized ONNX artifact
available to Transformers.js as `q8`, with 256-token truncation, attention-mask
mean pooling, and L2 normalization. The API baseline is OpenAI
`text-embedding-3-small`; the harness skips it when `OPENAI_API_KEY` is absent.

Hit@1 and Hit@3 are the fraction of in-scope queries with any expected ID in
the first one or three results. Recall@3 averages the fraction of each query's
expected IDs found in the first three. MRR uses the first expected ID in the
full ranking. These ranking scores are measured before refusal. A query is
refused if its top score is at or below the threshold. For each model, the
harness picks a dev cutoff that maximizes refusal F1, breaking ties by higher
refusal precision and then the lower cutoff. It applies the cutoff unchanged
to test. Refusal is the positive class.

## Results

| Model                | Split | Hit@1 | Hit@3 | Recall@3 |   MRR | Refusal precision | Refusal recall | Refusal F1 |
| -------------------- | ----- | ----: | ----: | -------: | ----: | ----------------: | -------------: | ---------: |
| MiniLM q8            | Dev   | 62.5% | 84.4% |    78.1% | 0.759 |             37.5% |          75.0% |      0.500 |
| MiniLM q8            | Test  | 87.5% | 96.9% |    91.7% | 0.926 |             22.7% |          31.3% |      0.263 |
| OpenAI (key not set) | —     |     — |     — |        — |     — |                 — |              — |          — |

On test, the threshold correctly refused 5 out-of-scope requests, missed 11,
and incorrectly refused 17 in-scope requests (47 were accepted). The drop from
dev to test shows why a fixed cutoff should not be used to claim a verified
match. The split also changes topic and wording; the hand-written queries and
small test set do not estimate production accuracy. Evaluate a separate
coverage check against hard negatives before releasing an Ask flow that
automatically accepts results.

The portable index is **40,459 bytes** (39.5 KiB): a little-endian float32
matrix plus a compact UTF-8 JSON ID list. That excludes the Chroma database,
browser runtime, and model download. Separately, ONNX weights are 22,972,370
bytes (21.9 MiB) and `tokenizer.json` is 711,661 bytes (0.68 MiB).
Warm held-out latency was **34.6 ms p50 / 48.9 ms p95** on Windows with a
Ryzen 7 3700X, Python 3.11, and one ONNX Runtime CPU thread. This covers
tokenization, embedding, and full-corpus Chroma ranking after a warm-up query;
it excludes model load and index construction. It is not a browser or iPhone
measurement.

### Failure examples

| Query                       | Observed behavior                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `q048`: setting off by car  | `traveling-setting-out` ranked first (0.273), but the cutoff refused the query.                                            |
| `q060`: forgot at dinner    | `eating-drinking-before` ranked ahead of the expected `eating-drinking-forgot` (0.516 top score).                          |
| `q101`: sneeze reply form   | `sneezing-exchange` ranked first (0.670); confidence was high despite the requested form being out of scope.               |
| `q106`: distress after news | `distress-worry-grief` ranked first (0.268), the expected `distress-time` missed the top three, and the query was refused. |

## Reproduce

Use Python 3.11 or 3.12. From the repository root in PowerShell:

```powershell
python -m venv eval\.venv
.\eval\.venv\Scripts\python.exe -m pip install -r eval\requirements.txt
.\eval\.venv\Scripts\python.exe -m unittest discover -s eval
.\eval\.venv\Scripts\python.exe eval\benchmark.py --validate-only
.\eval\.venv\Scripts\python.exe eval\benchmark.py
```

On Linux/macOS, use `python3` to create the venv and `eval/.venv/bin/python`
to run the commands. The first local run downloads the public model assets
from Hugging Face; cached assets can be used without a network connection
(`HF_HUB_OFFLINE=1`). Use `--model local` to skip the OpenAI API even when a
key is set. To reproduce only the API baseline, supply `OPENAI_API_KEY` in the
environment and use `--model openai`. That run sends the public corpus fields
and synthetic queries to the embedding API and may incur charges.
