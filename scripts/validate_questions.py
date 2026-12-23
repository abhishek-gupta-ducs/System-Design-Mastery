#!/usr/bin/env python3
"""Checks quiz and exam JSON files for structure and course rules.

Usage: python3 scripts/validate_questions.py [path ...]
With no paths, checks every quiz, module exam, and the final exam.
"""
import glob
import json
import re
import sys
from collections import Counter

ROOT = __file__.rsplit("/scripts/", 1)[0]
CONTENT = f"{ROOT}/content"

# Throwaway distractors that make questions solvable by elimination.
JOKE_OPTIONS = re.compile(
    r"^(fax|hope|only hope|css|dns names|logos?|blood type|no columns|ignore|"
    r"delete everything|deletes database|disables tls|email bcc all|pray)\.?$",
    re.I,
)


def check_mcq(q, where, errors):
    opts = q.get("options") or []
    ids = [o.get("id") for o in opts]
    if len(opts) != 4:
        errors.append(f"{where}: needs 4 options, has {len(opts)}")
    if len(set(ids)) != len(ids):
        errors.append(f"{where}: duplicate option ids")
    if q.get("answer") not in ids:
        errors.append(f"{where}: answer {q.get('answer')!r} is not an option id")
    expl = q.get("explanations") or {}
    for oid in ids:
        if not str(expl.get(oid, "")).strip():
            errors.append(f"{where}: missing explanation for option {oid}")
    texts = [str(o.get("text", "")).strip() for o in opts]
    if any(not t for t in texts):
        errors.append(f"{where}: empty option text")
    if len({t.lower() for t in texts}) != len(texts):
        errors.append(f"{where}: duplicate option text")
    for t in texts:
        if JOKE_OPTIONS.match(t):
            errors.append(f"{where}: throwaway option {t!r}")


def check_descriptive(q, where, errors):
    if len(str(q.get("modelAnswer", "")).strip()) < 40:
        errors.append(f"{where}: modelAnswer missing or too short")
    rubric = q.get("rubric") or []
    if not (2 <= len(rubric) <= 5) or any(not str(r).strip() for r in rubric):
        errors.append(f"{where}: rubric needs 2-5 non-empty items")


def check_file(path, errors):
    try:
        data = json.load(open(path, encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        errors.append(f"{path}: invalid JSON ({e})")
        return
    questions = data.get("questions") or []
    is_quiz = "/quizzes/" in path
    if is_quiz:
        if not data.get("lessonId") or not data.get("title"):
            errors.append(f"{path}: needs lessonId and title")
    else:
        for key in ("id", "title", "description", "scope"):
            if not data.get(key):
                errors.append(f"{path}: needs {key}")

    seen = set()
    counts = Counter()
    for i, q in enumerate(questions):
        qid = q.get("id") or f"#{i}"
        where = f"{path}:{qid}"
        if qid in seen:
            errors.append(f"{where}: duplicate question id")
        seen.add(qid)
        if q.get("difficulty") not in ("easy", "medium", "hard"):
            errors.append(f"{where}: bad difficulty {q.get('difficulty')!r}")
        if not str(q.get("question", "")).strip():
            errors.append(f"{where}: empty question")
        if q.get("type") == "mcq":
            check_mcq(q, where, errors)
        elif q.get("type") == "descriptive":
            check_descriptive(q, where, errors)
        else:
            errors.append(f"{where}: bad type {q.get('type')!r}")
        counts[(q.get("type"), q.get("difficulty"))] += 1

    mcq = [counts[("mcq", d)] for d in ("easy", "medium", "hard")]
    desc = sum(v for (t, _), v in counts.items() if t == "descriptive")
    if is_quiz:
        if mcq != [5, 5, 5]:
            errors.append(f"{path}: quiz needs 5/5/5 easy/medium/hard MCQs, has {mcq}")
        if not 1 <= desc <= 2:
            errors.append(f"{path}: quiz needs 1-2 descriptive questions, has {desc}")
    elif path.endswith("final-exam.json"):
        if sum(mcq) < 50:
            errors.append(f"{path}: final exam needs at least 50 MCQs, has {sum(mcq)}")
    else:
        if sum(mcq) < 20:
            errors.append(f"{path}: module exam needs at least 20 MCQs, has {sum(mcq)}")
        if not 2 <= desc <= 4:
            errors.append(f"{path}: module exam needs 2-4 descriptive questions, has {desc}")


def main():
    paths = sys.argv[1:] or (
        sorted(glob.glob(f"{CONTENT}/modules/M*/quizzes/*.json"))
        + sorted(glob.glob(f"{CONTENT}/modules/M*/exams/*.json"))
        + [f"{CONTENT}/final-exam.json"]
    )
    errors = []
    for p in paths:
        check_file(p, errors)
    for e in errors:
        print(e)
    print(f"checked {len(paths)} files, {len(errors)} problems")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
