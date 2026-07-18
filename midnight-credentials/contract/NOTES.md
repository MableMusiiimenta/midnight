# Compact Language Reference Notes
# (for credential.compact)

## Key primitives used

- `Bytes<N>`         — fixed-length byte array
- `Uint<N>`          — unsigned integer of N bits
- `Set<T>`           — on-chain set with `insert`, `member`, `remove`
- `Counter`          — monotonically increasing counter
- `persistentHash`   — SHA-256-based commitment hash (ZK-friendly)
- `witness`          — private input declaration (never revealed in proofs)
- `pure circuit`     — deterministic helper function (no side effects)
- `export circuit`   — callable on-chain transaction

## Degree level enum
0 = Certificate
1 = Diploma
2 = Bachelor
3 = Master
4 = PhD

## Institution codes (4-char ASCII)
MAKU = Makerere University, Uganda
UBSC = University of Botswana
UDSM = University of Dar es Salaam, Tanzania
UNBI = University of Nairobi, Kenya
DEMO = Demo / Test institution
