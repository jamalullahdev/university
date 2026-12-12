# Content check for the CS401 and CS601 pilot lessons

Checked on 10 December 2026. Review scope is one objective in each course. The worked problems are original practice. The sources below establish the concepts and calculation rules.

## CS401 · Segmented physical addressing

**Source.** The local VU lecture notes for Computer Architecture and Assembly Language Programming cover segmented memory in §1.8, PDF pages 20–22 and printed pages 12–14, and address wraparound in §2.7, PDF pages 34–35 and printed pages 26–27. VU OpenCourseWare places segmented memory at lecture 4 and addressing modes at lecture 7. These early topics support the pilot’s course placement. The public calendar gives the teaching order without confirming an offering-specific midterm cutoff. [Local VU lecture notes](../../course_catalog_data/CS401/handout/CS401_vu_updated_1nBuOO2P.pdf) · [VU CS401 course calendar](https://ocw.vu.edu.pk/CourseOverview.aspx?cat=Computer+Science%2FInformation+Technology+&course=CS401) · [CS401 lesson data](../../data/courses/cs401/modules.json)

| Claim or artifact | Evidence and outcome |
| --- | --- |
| Address bus, offset width, and instruction fetch | §1.8 describes a 20-bit physical address, 16-bit offsets within 64 KiB windows, and instruction fetch relative to the Code Segment register (CS) with the Instruction Pointer (IP). The units and ranges in the guide agree. |
| Physical base, alignment, and aliasing | §1.8 describes four trailing zero bits, zero-extension of the offset, addition, and overlapping windows. The guided example gives `2A3F0h + 000D6h = 2A4C6h` and `2A4C0h + 00006h = 2A4C6h`. |
| Distinct offset and physical wraparound | §2.7 distinguishes truncation to 16 bits during effective-offset formation from truncation to 20 bits at physical-address formation. The guide’s `FFFEh:0030h` gives `00010h`. The recall input `FFFDh:006Ah` gives `0003Ah`, also reached by `0003h:000Ah`. |
| Diagram and labels | The SVG, alternate text, and caption agree with the worked example. The two input values are aligned at the units column, and the highlighted output correctly shows five hexadecimal digits. |

**Decision.** Pass for the segmented-addressing objective. The finding applies to the cited lesson and visual. The full course boundary and existing question bank remain separate review jobs.

The existing practice topic label groups five address-calculation questions with five questions on data directives, operand roles, or little-endian storage. The address objectives match `cs401-p1-11` to `cs401-p1-14` and `cs401-p1-17`. Use question-level mapping if a review link promises to open the exact concept. [CS401 question bank](../../data/courses/cs401/mcqs.json)

## CS601 · Nyquist bit-rate limit and Shannon capacity

**Source.** The local 806-page merged CS601 lecture-slide file follows the Virtual University course’s chapter and topic sequence. The official calendar identifies chapter 3 topic 49 as data-rate limits and topic 50 as Shannon capacity. The repository’s study plan groups these topics into the second study session block, while the OCW calendar places them in teaching week 3. Keep authoring or study-plan sequencing distinct from official week numbering. No offering-specific midterm cutoff was established in the public calendar. [Local CS601 slide deck](../../course_catalog_data/CS601/handout/CS601_vu_updated_11k00zle.pdf) · [VU CS601 course calendar](https://ocw.vu.edu.pk/CourseOverview.aspx?cat=Computer+Science%2FInformation+Technology+&course=CS601) · [CS601 study plan](../../data/courses/cs601/study_plan.json)

| PDF page | Verified evidence |
| --- | --- |
| 162 | The slide defines signal-to-noise ratio as signal power divided by noise power, and shows its decibel form `10 log₁₀(SNR)`. |
| 169–171 | The noiseless model shows `2B log₂(L)` and contrasts two and four signal levels. The formula is logarithmic in `L`. The handwritten direct-proportionality shorthand on page 169 conflicts with that formula and is unsuitable as a teaching claim. |
| 172–175 | The noisy-channel capacity formula is `B log₂(1 + SNR)`. The deck treats Shannon capacity as an upper bound and describes using both models when assessing a transmission design. |
| 181 | Worked example 3.39 converts decibels back to a linear ratio with `10^(SNR_dB/10)`, then uses that ratio inside Shannon’s formula. |
| 184–185 | Worked example 3.41 first finds a Shannon ceiling, chooses a lower design rate, and then uses the Nyquist expression to calculate a signal-level requirement. |

The relevant merged-deck slides have no printed page labels. Cite the PDF page positions. The local file `CS601_vu_updated_1uOeEJYv.pdf` is headed **Computer Graphics (CS602)** on its title page and table of contents. The first pages of `CS601_vu_highlighted_1Na8mj1g.pdf` discuss goals-oriented requirements engineering. Exclude both from verified CS601 source counts. [CS602 file](../../course_catalog_data/CS601/handout/CS601_vu_updated_1uOeEJYv.pdf) · [Requirements engineering file](../../course_catalog_data/CS601/handout/CS601_vu_highlighted_1Na8mj1g.pdf)

### Independently checked drafting inputs

| Input | Expected result |
| --- | --- |
| `B = 2,000 Hz`, `L = 16`, `SNR_dB = 15 dB`, target `14 kb/s` | Nyquist gives `16,000 b/s`. Linear SNR is `31.6227766`. Shannon gives `10,055.6153 b/s`, so the target exceeds the noise ceiling. |
| Noiseless `B = 1,500 Hz`, `L = 8` | Nyquist gives `9,000 b/s`. |
| Noisy `B = 3,000 Hz`, `L = 4`, linear `SNR = 7` | Nyquist gives `12,000 b/s`; Shannon gives `9,000 b/s`. A rate under both ceilings survives the screen. Achievable throughput depends on the actual signalling and coding. |

These answers were derived before reading the lesson draft. The author’s final wording, figure, and citations must agree with these values.

### Draft comparison and practice review

- The draft’s worked result, recall answers, rounding, and units match the independent calculations. The diagram’s bars and 14 kb/s marker follow the same linear scale and agree with its alternate text. Phone readability is a browser check.
- The course bank links four questions with numeric answers that agree with the cited rules. The pilot removes answer-specific formatting and embedded derivations from the four option lists. The combined-limit explanation now distinguishes equal theoretical ceilings from actual throughput. [CS601 question bank](../../data/courses/cs601/mcqs.json)

**Decision.** The CS601 calculations, source anchors, and revised practice explanations pass. The beginner explanation now specifies that Shannon needs the signal-to-noise ratio or enough information to calculate it.
