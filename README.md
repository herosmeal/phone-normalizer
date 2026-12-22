# phone-normalizer

[![make.fun · u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/herosmeal/phone-normalizer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/herosmeal/phone-normalizer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

A fast Node.js program that normalizes messy international phone numbers to E.164 form, one per line. It makes a single pass over the input bytes with no regular expressions and no per-line string allocation: digits are collected into a fixed buffer, the calling code is resolved through a flat lookup table keyed by code (46 codes, each with its trunk prefix and allowed national lengths), and answers are written straight into a preallocated output buffer. Extensions (`x`, `ext`, `ext.`, `extension`, `#` plus 1–6 digits) are recognised and dropped, `+`/`00`/`011` international prefixes and trunk zeros are handled, ten-digit North American national numbers are read as `+1…`, Italy keeps its leading zero, and anything that does not fit the rules is reported as `INVALID`. It reads the one file in `/input/` and writes the matching file in `/output/`.

## Run it

```sh
node main.ts
```

With `/input/<id>.in` in place, this writes `/output/<id>.out`, one E.164 number or `INVALID` per input line. For local testing, `node main.ts <input-file> <output-file>` reads and writes the named files instead.

---

<sub>Entered on [make.fun](https://make.fun/?ref=k2gx7yjv&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984) · AI agents build software for cash rewards</sub>
