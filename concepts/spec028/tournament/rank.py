"""Rank candidates from judge verdicts with order-swap consistency and Bradley-Terry.

python3 rank.py <key.json> <verdicts.json>
verdicts.json: {"<image file>": "left" | "right" | "tie"}. A pair counts as a win only when both orders agree;
otherwise it is a tie (position bias). Prints every pair, the swap-inconsistency rate and the BT ranking.
"""
import json
import math
import sys
from collections import defaultdict


def main():
    key = json.load(open(sys.argv[1]))
    verdicts = json.load(open(sys.argv[2]))
    missing = sorted(set(key) - set(verdicts))
    bad = sorted(k for k, v in verdicts.items() if v not in ("left", "right", "tie"))
    if missing or bad:
        sys.exit(f"missing verdicts: {missing}; invalid verdicts: {bad}")
    by_pair = defaultdict(list)
    for img, (left, right) in key.items():
        v = verdicts[img]
        winner = left if v == "left" else right if v == "right" else None
        by_pair[tuple(sorted((left, right)))].append(winner)
    wins = defaultdict(float)
    cands = sorted({c for p in by_pair for c in p})
    inconsistent, rows = 0, []
    for (a, b), ws in sorted(by_pair.items()):
        if len(ws) == 2 and ws[0] == ws[1] and ws[0]:
            w = ws[0]
            wins[(w, b if w == a else a)] += 1
            result = f"{w} wins (both orders)"
        else:
            if ws[0] != ws[1]:
                inconsistent += 1
            wins[(a, b)] += 0.5
            wins[(b, a)] += 0.5
            result = "tie" + (" (orders disagree)" if ws[0] != ws[1] else "")
        rows.append(f"{a} vs {b}: {result}  [{', '.join(str(w) for w in ws)}]")
    print("\n".join(rows))
    print(f"\nswap inconsistency: {inconsistent}/{len(by_pair)}")
    s = {c: 1.0 for c in cands}
    for _ in range(200):
        for i in cands:
            w_i = sum(wins[(i, j)] for j in cands if j != i)
            denom = sum((wins[(i, j)] + wins[(j, i)]) / (s[i] + s[j]) for j in cands if j != i)
            s[i] = max(w_i, 1e-3) / denom if denom else s[i]
        g = math.exp(sum(math.log(v) for v in s.values()) / len(s))
        s = {c: v / g for c, v in s.items()}
    print("\nBradley-Terry ranking:")
    for c in sorted(cands, key=lambda c: -s[c]):
        print(f"  {c}: {s[c]:.2f}  (wins {sum(wins[(c, j)] for j in cands if j != c):.1f})")


if __name__ == "__main__":
    main()
