# CS601 — Part 2: Signals, Impairments & Performance (Modules 028–053)

> **Handout Pages:** 39–85 | **Goal:** Master every theoretical concept, formula, unit conversion, solved numerical, and memory hook for Signals, Bandwidth, Impairments, Nyquist/Shannon, and Latency.

---

## 1. Analog vs. Digital Signals (Modules 028–038)

- **Analog Signal:** Has **infinitely many** levels of intensity over a period of time (smooth, continuous wave).
- **Digital Signal:** Can have only a **limited number** of defined values (usually `0` and `1`).
- **Periodic vs. Nonperiodic (Aperiodic):**
  - **Periodic:** Completes a pattern within a measurable time frame (**period $T$**) and repeats it identically. Used in analog data communication (sine waves).
  - **Nonperiodic:** Changes without exhibiting a repeating pattern over time. Used in digital data communication.

### Sine Wave Parameters — Visual & Mathematical
$$s(t) = A \sin(2\pi f t + \phi)$$

```text
Amplitude
  +A |     .-.           .-.
     |    /   \         /   \
   0 |---/-----\-------/-----\------> Time (t)
     |  /       \     /       \
  -A |-'         '-.-'         '-
        |<--- T --->|   (Period T = 1/f)
```

| Parameter | Symbol | Unit | Formula & Intuition |
| :--- | :--- | :--- | :--- |
| **Peak Amplitude** | $A$ | Volts (V) | Height of wave = signal strength |
| **Period** | $T$ | Seconds (s) | Time for **1 complete cycle**: $T = \frac{1}{f}$ |
| **Frequency** | $f$ | Hertz (Hz) | **Cycles per second** (rate of change): $f = \frac{1}{T}$ |
| **Phase** | $\phi$ | Degrees / Radians | Horizontal shift relative to $t = 0$ ($360^\circ = 2\pi\text{ rad}$) |
| **Wavelength** | $\lambda$ | Meters (m) | Physical distance 1 cycle travels: $\lambda = c \cdot T = \frac{c}{f}$ |

> [!TIP]
> **Phase Memory Hook:**
> - $0^\circ$ = starts at 0 going up
> - $90^\circ$ ($\pi/2$) = starts at **peak $+A$**
> - $180^\circ$ ($\pi$) = starts at 0 going **down** (inverted)
> - $360^\circ$ ($2\pi$) = full cycle (same as $0^\circ$)

### Time Domain vs. Frequency Domain
- **Time-Domain Plot:** Amplitude vs. Time (shows waveform shape; phase is visible, frequency is inferred).
- **Frequency-Domain Plot:** Amplitude vs. Frequency (a pure sine wave is a **single vertical spike** at frequency $f$; phase is not shown).

### Composite Signals & Bandwidth
- **Fourier Analysis:** Any composite signal is a sum of simple sine waves with different frequencies, amplitudes, and phases.
- **Bandwidth ($B$):** Width of the frequency spectrum:
  $$B = f_{\text{highest}} - f_{\text{lowest}}$$

---

## 2. Digital Signals & Transmission (Modules 039–044)

- **Bit Rate ($N$):** Number of bits sent in 1 second (**bps**).
- **Bit Length:** Physical distance 1 bit occupies on the medium:
  $$\text{Bit Length} = \text{Propagation Speed} \times \text{Bit Duration}$$
- **Digital Signal as Composite Analog:** A digital signal is a composite analog signal with **infinite bandwidth** (made of infinite odd harmonics). Higher bandwidth = sharper, cleaner square pulses.

### Baseband vs. Broadband Transmission
| Feature | Baseband Transmission | Broadband Transmission (Modulation) |
| :--- | :--- | :--- |
| **Channel Type** | **Low-pass** channel (starts at/near $0\text{ Hz}$) | **Band-pass** channel (does not start at $0\text{ Hz}$) |
| **Modulation?** | **No** (digital signal sent directly) | **Yes** (digital signal converted to analog) |
| **Typical Use** | LANs (Ethernet), short-distance cables | Telephone lines, wireless, cable TV |

---

## 3. Transmission Impairments (Modules 045–048)

### Memory Hook: 3 Impairments — **"A-D-N"**
1. **Attenuation:** Loss of energy as signal travels through a medium (overcome by **amplifiers**).
   $$\text{dB} = 10 \log_{10} \frac{P_2}{P_1}$$
   - **Negative dB** = power loss (attenuation); **Positive dB** = power gain (amplification).
   - *Solved Example:* If a signal loses half its power ($P_2 = 0.5 P_1$): $\text{dB} = 10 \log_{10}(0.5) \approx -3\text{ dB}$.
2. **Distortion:** Signal changes its **shape/form** because different frequency components travel at different speeds (different propagation delays) in a composite signal.
3. **Noise:** Unwanted signals that corrupt the transmitted signal.

### Memory Hook: 4 Types of Noise — **"T-I-C-I"**
| Type | Cause |
| :--- | :--- |
| **T**hermal Noise | Random motion of electrons in a wire (increases with temperature) |
| **I**nduced Noise | Sources like motors and appliances acting as transmitting antennas |
| **C**rosstalk | Effect of one wire on another (adjacent wires acting as antennas) |
| **I**mpulse Noise | Sudden spikes of energy from power lines, lightning, etc. (most damaging to digital data) |

### Signal-to-Noise Ratio (SNR)
$$\text{SNR} = \frac{\text{Average Signal Power}}{\text{Average Noise Power}}, \qquad \text{SNR}_{\text{dB}} = 10 \log_{10}(\text{SNR})$$

---

## 4. Data Rate Limits: Nyquist & Shannon (Modules 049–050)

| Channel | Formula | Purpose |
| :--- | :--- | :--- |
| **Noiseless (Nyquist)** | $\text{BitRate} = 2 \times B \times \log_2 L$ | Theoretical max bit rate for a noiseless channel with $L$ signal levels |
| **Noisy (Shannon)** | $C = B \times \log_2(1 + \text{SNR})$ | Theoretical upper limit (capacity $C$ in bps) for a noisy channel |

> [!IMPORTANT]
> **Solved Numerical (Exam Favorite):**
> A channel has bandwidth $B = 3000\text{ Hz}$ and $\text{SNR}_{\text{dB}} = 30\text{ dB}$. Find Shannon capacity $C$:
> 1. Convert $\text{SNR}_{\text{dB}}$ to plain ratio: $\text{SNR} = 10^{30/10} = 1000$.
> 2. $C = 3000 \times \log_2(1 + 1000) \approx 3000 \times 9.97 \approx 29,910\text{ bps} \approx 30\text{ kbps}$.

---

## 5. Network Performance (Modules 051–053)

- **Throughput:** Actual rate at which data is successfully sent (always $\le$ Bandwidth).
- **Latency (Delay):** Total time for a complete message to arrive:
  $$\text{Latency} = \text{Propagation Time} + \text{Transmission Time} + \text{Queuing Time} + \text{Processing Delay}$$
  - $\text{Propagation Time} = \frac{\text{Distance}}{\text{Propagation Speed}}$
  - $\text{Transmission Time} = \frac{\text{Message Size (bits)}}{\text{Bandwidth (bps)}}$
- **Jitter:** Variation in packet arrival delay.
- **Bandwidth-Delay Product ($\text{BDP}$):**
  $$\text{BDP} = \text{Bandwidth (bps)} \times \text{Delay (s)}$$
  Defines the **maximum number of bits that can fill the link** at any instant (pipe capacity).
