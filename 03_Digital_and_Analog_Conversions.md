# CS601 — Part 3: Digital & Analog Conversions (Modules 054–088)

> **Handout Pages:** 87–132 | **Goal:** Master Line Coding, Block Coding, Scrambling, PCM & Delta Modulation, Serial/Parallel Modes, ASK/FSK/PSK/QAM, Constellation Diagrams, and AM/FM/PM.

---

## 1. Digital-to-Digital Conversion: Line Coding (Modules 054–060)

### Data Rate ($N$) vs. Signal / Baud Rate ($S$)
- **Data Element:** Smallest entity representing information (**bit**).
- **Signal Element:** Shortest unit of a digital signal (carries $r$ data elements, where $r = \log_2 L$).
- **Formula:**
  $$S = c \times N \times \frac{1}{r}$$
  - $N$ = data rate (bps), $S$ = signal/baud rate (baud), $c$ = case factor ($0 \le c \le 1$; average $c = \frac{1}{2}$).
  - **Key Insight:** We want **high $N$** (fast data) and **low $S$** (less bandwidth needed).

### Line Coding Schemes — Complete Theory & Visuals
```mermaid
flowchart TD
    LC["Line Coding"] --> Uni["Unipolar: NRZ<br/>(0V and +V only)"]
    LC --> Pol["Polar<br/>(+V and -V)"]
    LC --> Bip["Bipolar<br/>(+V, 0V, -V)"]
    LC --> Multi["Multilevel / Multitransition<br/>(2B1Q, 8B6T, MLT-3)"]
    Pol --> P1["NRZ-L & NRZ-I"]
    Pol --> P2["RZ (returns to 0 mid-bit)"]
    Pol --> P3["Biphase: Manchester & Diff. Manchester"]
    Bip --> B1["AMI (0=0V, 1=alt ±V)"]
    Bip --> B2["Pseudoternary (1=0V, 0=alt ±V)"]
```

| Scheme | Encoding Rule | DC Component? | Self-Synchronizing? | Bandwidth |
| :--- | :--- | :--- | :--- | :--- |
| **Unipolar NRZ** | `1` = $+V$, `0` = $0\text{V}$ | **Yes** (high) | No | $N/2$ |
| **Polar NRZ-L** | Level = bit (`0` = $+V$, `1` = $-V$) | Yes | No (long `0`s or `1`s) | $N/2$ |
| **Polar NRZ-I** | **Invert** on `1`; no change on `0` | Yes | Better for `1`s, not `0`s | $N/2$ |
| **Polar RZ** | `1` = $+V \to 0$; `0` = $-V \to 0$ | No | **Yes** (mid-bit transition) | **$N$** (2× NRZ) |
| **Manchester** | Mid-bit transition: `0` = High→Low, `1` = Low→High | **No** | **Yes** (used in 10Mbps Ethernet) | **$N$** |
| **Diff. Manchester** | Always mid-bit transition; `0` = transition at **start**, `1` = **no** transition at start | **No** | **Yes** (used in Token Ring) | **$N$** |
| **Bipolar AMI** | `0` = $0\text{V}$, `1` = alternating $+V / -V$ | **No** | No (long `0`s) | $N/2$ |
| **Pseudoternary** | `1` = $0\text{V}$, `0` = alternating $+V / -V$ | **No** | No (long `1`s) | $N/2$ |

> [!TIP]
> **Memory Hook for Manchester vs. Differential Manchester:**
> - **Manchester:** Look at the **middle** (`0` = down $\downarrow$, `1` = up $\uparrow$).
> - **Differential Manchester:** Look at the **start** (`0` = **yes** transition, `1` = **no** transition).

---

## 2. Block Coding & Scrambling (Modules 061–066)

- **Block Coding ($mB/nB$):** Adds redundancy ($n > m$) for synchronization & error detection:
  - **4B/5B:** Maps 4-bit groups to 5-bit groups (20% overhead, ensures no more than 3 consecutive `0`s; used with NRZ-I in 100Mbps Ethernet).
  - **8B/10B:** Maps 8 bits to 10 bits (25% overhead, better error detection).
- **Scrambling:** Fixes long runs of `0`s in **AMI** without increasing bandwidth by inserting **violation ($V$)** and **bipolar ($B$)** pulses:
  - **B8ZS (Bipolar with 8-Zero Substitution):** Replaces **8 consecutive `0`s** with `000VB0VB` ($V$ = same polarity as previous `1`; $B$ = opposite polarity).
  - **HDB3 (High-Density Bipolar 3-Zero):** Replaces **4 consecutive `0`s** with `000V` (if nonzero pulses since last substitution is **odd**) or `B00V` (if **even**).

---

## 3. Analog-to-Digital Conversion (Modules 067–072)

### Pulse Code Modulation (PCM) — 3 Steps
```mermaid
flowchart LR
    A["Analog Signal"] --> S["1. Sampling<br/>(PAM)"] --> Q["2. Quantization<br/>(Assign discrete levels)"] --> E["3. Encoding<br/>(Binary bits)"] --> D["Digital Signal"]
```
- **Nyquist Sampling Theorem:** $f_s \ge 2 \times f_{\text{max}}$
- **PCM Bit Rate:** $\text{Bit Rate} = f_s \times n_b$ (where $n_b = \log_2 L$ bits per sample).
- **Delta Modulation (DM):** Simpler than PCM; sends only **1 bit per sample** (`1` if analog signal rises, `0` if it falls).

---

## 4. Transmission Modes (Modules 073–075)

| Mode | Wires | Synchronization | Use Case |
| :--- | :--- | :--- | :--- |
| **Parallel** | $n$ wires ($n$ bits/clock) | Shared clock | Short distance, high speed (internal buses) |
| **Serial — Asynchronous** | 1 wire | **Start bit (`0`) + Stop bit (`1`)** per byte | Keyboards, low-speed links |
| **Serial — Synchronous** | 1 wire | Continuous bit stream, shared clock | High-speed network links |
| **Serial — Isochronous** | 1 wire | Fixed-rate, guaranteed timing | Real-time audio/video |

---

## 5. Digital-to-Analog & Analog-to-Analog Modulation (Modules 076–088)

### Digital-to-Analog (Carrier Modulation)
| Scheme | What Varies? | Bandwidth Formula | Key Notes |
| :--- | :--- | :--- | :--- |
| **ASK** | **Amplitude** | $B = (1 + d) \times S$ | Simple, but **very susceptible to noise** |
| **FSK** | **Frequency** | $B = (1 + d) \times S + 2\Delta f$ | Less noise-sensitive than ASK, uses more bandwidth |
| **PSK** | **Phase** | $B = (1 + d) \times S$ | **BPSK** (2 phases = 1 bit/baud), **QPSK** (4 phases = 2 bits/baud) |
| **QAM** | **Amplitude + Phase** | $B = (1 + d) \times S$ | Most efficient (e.g., 16-QAM = 4 bits/baud, 64-QAM = 6 bits/baud) |

- **Constellation Diagram:** 2D plot with **In-phase ($I$)** on X-axis and **Quadrature ($Q$)** on Y-axis. Distance from origin = **amplitude**; angle = **phase**.

### Analog-to-Analog Modulation
- **AM (Amplitude Modulation):** $B_{\text{AM}} = 2 \times B_{\text{signal}}$ (used in AM radio, 530–1700 kHz).
- **FM (Frequency Modulation):** $B_{\text{FM}} = 2(1 + \beta) B_{\text{signal}}$ (used in FM radio, 88–108 MHz; higher quality, less noise).
- **PM (Phase Modulation):** Carrier phase varies proportionally to modulating signal amplitude.
