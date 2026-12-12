# Independent course pilot checks

The expected results below were derived from the local source material and calculated before comparing against the authored lessons. These are objective checks for two pilot lessons. Course-wide coverage and releases have separate gates in the [rollout plan](course-rollout-plan.md).

## CS401 midterm · Segmented physical addresses

The assembly lecture handout identifies the original Intel 8088 segmented memory model in §1.8, PDF pages 20–22 (printed pages 12–14). Its §2.7, PDF pages 34–35 (printed pages 26–27), distinguishes a 16-bit offset wrap from a 20-bit physical address wrap. The packet credits lecturer Belal Hashmi and compiler Junaid Haroon. [Local CS401 lecture handout](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf)

The physical address is `(segment × 16 + offset) mod 2²⁰`. In hexadecimal, shift the segment one digit to the left, add the offset, and retain the rightmost five digits.

| Fixture | Independent derivation | Expected result |
| --- | --- | --- |
| `2A3F:00D6` | `2A3F0h + 00D6h = 2A4C6h`. In the second digit from the right, `Fh + Dh = 1Ch`. The carry turns `3h` into `4h`. | `2A4C6h` |
| `2A4C:0006` | `2A4C0h + 0006h = 2A4C6h`. The segment advances by `Dh × 10h = D0h` and the offset drops by `D0h`. | Same byte as `2A3F:00D6` |
| `FFFD:006A` | `FFFD0h + 006Ah = 10003Ah`. Subtract `100000h` to leave the low 20 bits. | Physical `0003Ah` |
| Alias of `FFFD:006A` using segment `0003h` | Base is `00030h`. Required offset is `0003Ah − 00030h = 000Ah`. | `0003:000A` |
| `FFFF:000F` followed by `FFFF:0010` | Raw sums are `FFFFFh` and `100000h`. | Last address `FFFFFh`, then first address `00000h` |
| `DS=1000h`, `BX=FFF0h`, effective address `[BX+20h]` | The 16-bit offset wraps at `FFF0h + 20h = 10010h → 0010h`. Then add the segment base `10000h`. | Physical `10010h`; the offset step wraps before adding the segment base. |

**Checks for the explanation and diagram.** Read `CS:IP` as a segment:offset pair. Shifting applies to the segment alone. Distinguish a six-digit intermediate sum from the five-digit address on the 8088 bus. An example with a carry must show where that carry comes from. Keep the 8088 qualification in the wraparound case because the lesson scope is the original 20-bit processor.

## CS601 midterm · Nyquist and Shannon data rate limits

The matching local lecture-slide packet identifies Data Communication chapter 3, topics 29–53 on PDF page 1. Pages 160–165 cover signal-to-noise ratio (SNR), pages 167–171 introduce data rate limits and Nyquist’s noiseless-channel model, pages 172–175 cover Shannon’s noisy-channel capacity and using both limits, and pages 180 and 183–184 cover decibel and combined examples. Treat these as PDF page positions. [Local CS601 slide packet](../../course_catalog_data/CS601/handout/CS601_vu_updated_11k00zle.pdf)

The noiseless signaling bound is `2B log₂(L)`. The noisy-channel capacity is `B log₂(1 + SNRlinear)`. Use bandwidth `B` in Hz, `L` as the number of distinguishable signal levels, and `SNRlinear = 10^(SNRdB / 10)` for the power ratio. Rates are in bit/s.

| Fixture | Independent derivation | Expected result |
| --- | --- | --- |
| `B=3000 Hz`, `L=4`, noiseless model | `2 × 3000 × log₂(4) = 6000 × 2` | Nyquist bound `12,000 bit/s` |
| Same bandwidth, `SNR=30 dB` | Convert to `10^(30/10)=1000`, then evaluate `3000 × log₂(1001)`. | Shannon capacity `29,901.68 bit/s` (about `29.90 kb/s`) |
| Four-level signaling and a 30 dB channel specified together | The design must respect both the `12,000 bit/s` ideal signaling bound and the `29,901.68 bit/s` noise bound. | Four-level signaling bound is tighter. These are theoretical bounds and actual performance can be lower. |
| `B=3100 Hz`, `SNR=20 dB` | Convert to `10^(20/10)=100`, then evaluate `3100 × log₂(101)`. | Shannon capacity `20,640.46 bit/s`. A Nyquist result also needs `L`. With binary signaling the ideal rate is `6200 bit/s`. |
| `B=3000 Hz`, `L=4`, `SNR=0 dB` | Convert to `10^(0/10)=1`, then evaluate `3000 × log₂(2)`. | Shannon capacity `3000 bit/s`. It is the tighter bound. |
| `B=3000 Hz`, `SNR=-10 dB` | Convert to `10^(-10/10)=0.1`, then evaluate `3000 × log₂(1.1)`. | Shannon capacity `412.51 bit/s`. The negative decibel input corresponds to a positive power ratio. |
| `B=3000 Hz`, linear SNR of `0` | `3000 × log₂(1)`. | Zero capacity, distinct from the `0 dB` case. |

**Checks for the explanation and diagram.** Identify which model applies before selecting a formula. A decibel value goes through conversion before appearing in Shannon’s expression. Symbol rate and bit rate need distinct labels. Setting `B` and SNR alone does not determine a Nyquist rate, and setting `B` and `L` alone does not determine Shannon capacity. Keep channel capacity separate from the Nyquist sampling rate.

**Source exclusion.** The first PDF page of `CS601_vu_updated_1uOeEJYv.pdf` identifies it as CS602 Computer Graphics. The initial pages of `CS601_vu_highlighted_1Na8mj1g.pdf` discuss goals-oriented requirements engineering. Neither supplied evidence for the rate-limit lesson. The lecture-slide packet above is the source used here.

## Verification record

- Read the relevant PDF pages using `pdftotext`. Recomputed the hexadecimal results and both rate formulas with a second arithmetic check in Node.js using `Math.log2` and exponentiation. Retained full precision until rounding the displayed rates.
- **CS401 content comparison passed.** After deriving the expected results, compared the authored example, worked answer, recall question, answer and diagram text with the independent calculations. Both keys and the source page ranges match. [CS401 lesson package](../../data/courses/cs401/modules.json)
- **CS601 content comparison passed.** The authored example uses 2 kHz, 16 levels and 15 dB. Independent recalculation gives 16,000 bit/s and 10,055.6153 bit/s, so the noise ceiling rules out 14 kb/s. Recall case A gives 9000 bit/s at 1.5 kHz and eight levels. Recall case B gives 12,000 bit/s from four levels and 9000 bit/s from the linear power ratio of seven at 3 kHz. The two chart bars use 28 horizontal units per kb/s. Their widths of 448 and 282 approximate 16 and 10.06 kb/s, and the reference marker is at the 14 kb/s position. The course-package validator reported 18 of 18 passes after the lesson was added. [CS601 lesson package](../../data/courses/cs601/modules.json)
- Browser rendering, the mobile reader, and practice navigation are tracked separately.
