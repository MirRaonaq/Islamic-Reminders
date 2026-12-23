import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from benchmark import Query, Result, choose_threshold, load_queries, ranking_metrics, refusal_metrics


class BenchmarkTests(unittest.TestCase):
    def test_multi_label_recall_and_full_ranking_mrr(self):
        query = Query("a", "test", "example", frozenset({"b", "e"}), False)
        missed_top_three = Query("b", "test", "other", frozenset({"e"}), False)
        ranking = ("a", "b", "c", "d", "e")
        metrics = ranking_metrics([
            Result(query, ranking, 0.6),
            Result(missed_top_three, ranking, 0.6),
        ])
        self.assertEqual(metrics, {
            "hit_at_1": 0.0, "hit_at_3": 0.5, "recall_at_3": 0.25, "mrr": 0.35,
        })

    def test_threshold_uses_only_dev_and_refuses_at_cutoff(self):
        dev = [
            Result(Query("a", "dev", "off topic", frozenset(), True), ("a",), 0.2),
            Result(Query("b", "dev", "on topic", frozenset({"a"}), False), ("a",), 0.4),
        ]
        threshold = choose_threshold(dev)
        self.assertAlmostEqual(threshold, 0.3)
        held_out = [
            Result(Query("c", "test", "also off topic", frozenset(), True), ("a",), 0.6),
            Result(Query("d", "test", "also on topic", frozenset({"a"}), False), ("a",), threshold),
        ]
        self.assertEqual(refusal_metrics(held_out, threshold), {
            "precision": 0.0, "recall": 0.0, "f1": 0.0, "tp": 0, "fp": 1, "fn": 1, "tn": 0,
        })
        with self.assertRaisesRegex(ValueError, "dev results only"):
            choose_threshold(dev + held_out)

    def test_query_validation_rejects_unknown_labels_and_wrong_refusal_flags(self):
        row = {
            "id": "q1", "split": "dev", "query": "example",
            "expected_ids": ["unknown"], "should_refuse": False,
        }
        with TemporaryDirectory() as temp:
            path = Path(temp) / "queries.jsonl"
            for expected, error in [
                (["unknown"], "unknown reminder IDs"),
                ([], "empty exactly when"),
            ]:
                with self.subTest(expected=expected):
                    path.write_text(json.dumps({**row, "expected_ids": expected}), encoding="utf-8")
                    with self.assertRaisesRegex(ValueError, rf"queries\.jsonl:1: .*{error}"):
                        load_queries(path, {"a": "test document"})


if __name__ == "__main__":
    unittest.main()
