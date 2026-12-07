# CS601 — Past Papers: Subjective Questions & Model Answers (Midterm)

> **Source Basis:** Repeated VU CS601 Midterm Subjective Questions (Moaaz, Waqar, Junaid, and current VU exam patterns).  
> **Exam Format:** Short Questions (2–3 Marks) + Long Questions (5 Marks).

---

## Part 1: Frequently Repeated Short Questions (2 & 3 Marks)

### Q1. List the five components of a data communication system.
- **Model Answer:**
  1. **Message:** The information (data) to be communicated (text, numbers, images, audio, video).
  2. **Sender:** The device that sends the data message.
  3. **Receiver:** The device that receives the message.
  4. **Transmission Medium:** The physical path by which a message travels from sender to receiver.
  5. **Protocol:** A set of rules that govern data communication.

### Q2. What are the three characteristics of a sine wave?
- **Model Answer:**
  1. **Peak Amplitude ($A$):** Maximum strength/intensity of the signal.
  2. **Frequency ($f$) / Period ($T$):** Number of cycles per second ($f = 1/T$).
  3. **Phase ($\phi$):** Position of the waveform relative to time $0$.

### Q3. *(Numerical)* If a sine wave has a frequency of $6\text{ Hz}$, calculate its period.
- **Solution:**
  $$T = \frac{1}{f} = \frac{1}{6} \approx 0.167\text{ seconds}$$

### Q4. *(Numerical)* A human voice signal (max frequency $4000\text{ Hz}$) is sampled using PCM with $8\text{ bits/sample}$. Calculate the minimum sampling rate and bit rate.
- **Solution:**
  1. Minimum sampling rate (Nyquist): $f_s = 2 \times f_{\text{max}} = 2 \times 4000 = 8000\text{ samples/s}$.
  2. Bit rate: $\text{BitRate} = f_s \times n_b = 8000 \times 8 = 64,000\text{ bps} = 64\text{ kbps}$.

### Q5. Define Simplex mode of transmission with an example.
- **Model Answer:** In **Simplex** mode, communication is **unidirectional** (like a one-way street). Only one of the two devices on a link can transmit; the other can only receive. *Example:* Keyboard and traditional monitor.

### Q6. Name the three types of Bipolar encoding / scrambling schemes.
- **Model Answer:** **AMI** (Alternate Mark Inversion), **B8ZS** (Bipolar with 8-Zero Substitution), and **HDB3** (High-Density Bipolar 3-Zero).

### Q7. List the four types of Digital-to-Analog modulation.
- **Model Answer:** **ASK** (Amplitude Shift Keying), **FSK** (Frequency Shift Keying), **PSK** (Phase Shift Keying), and **QAM** (Quadrature Amplitude Modulation).

### Q8. How does impulse noise affect FSK / digital data?
- **Model Answer:** The duration of impulse noise is normally longer than the duration of a single bit, so when noise hits, it typically corrupts a **burst (set) of bits** rather than just a single bit.

### Q9. How is the bandwidth of a modem measured?
- **Model Answer:** The bandwidth (data rate) of a modem is measured in **bits per second (bps)**, not in bytes.

### Q10. Define Frequency Spectrum and Periodic Signal.
- **Model Answer:**
  - **Frequency Spectrum:** The collection of all component frequencies contained in a signal.
  - **Periodic Signal:** A signal that completes a pattern within a measurable time frame (period $T$) and repeats that pattern over identical subsequent periods.

---

## Part 2: Frequently Repeated Long Questions (5 Marks)

### Q11. Describe Return-to-Zero (RZ) encoding and explain why it is used.
- **Model Answer:**
  - **Problem Solved:** Long strings of `1`s or `0`s in NRZ cause the receiver to lose clock synchronization.
  - **How RZ Works:** RZ uses **three voltage levels** ($+V$, $0$, $-V$). The signal **always returns to zero** in the middle of each bit:
    - `1` = $+V \to 0$
    - `0` = $-V \to 0$
  - **Advantage:** Self-synchronizing (mid-bit transition in every bit).
  - **Disadvantage:** Requires **two signal changes per bit**, doubling the required bandwidth compared to NRZ.

### Q12. Compare NRZ-L and NRZ-I (Non-Return-to-Zero) encoding schemes.
- **Model Answer:**
  - **NRZ-L (Non-Return-to-Zero-Level):** The voltage **level** directly determines the bit value (e.g., $+V$ for `0`, $-V$ for `1`). Long runs of `0`s or `1`s cause synchronization loss.
  - **NRZ-I (Non-Return-to-Zero-Invert):** An **inversion** (change) of voltage level represents a `1`, while **no change** represents a `0`.
  - **Comparison:** NRZ-I is generally superior because a string of `1`s still provides transitions for synchronization (though a long string of `0`s still lacks transitions).

### Q13. *(Numerical)* A noiseless channel has a bandwidth of $3000\text{ Hz}$ and transmits a signal with $4$ signal levels. Calculate the maximum bit rate.
- **Solution (Nyquist Bit Rate):**
  $$\text{BitRate} = 2 \times B \times \log_2 L = 2 \times 3000 \times \log_2(4) = 6000 \times 2 = 12,000\text{ bps} = 12\text{ kbps}$$

### Q14. *(Numerical)* A noisy channel has bandwidth $4\text{ kHz}$ and $\text{SNR}_{\text{dB}} = 30\text{ dB}$. Calculate the Shannon Capacity.
- **Solution:**
  1. Convert $\text{SNR}_{\text{dB}}$ to plain ratio: $\text{SNR} = 10^{30/10} = 1000$.
  2. Apply Shannon's formula:
     $$C = B \times \log_2(1 + \text{SNR}) = 4000 \times \log_2(1001) \approx 4000 \times 9.97 \approx 39,880\text{ bps} \approx 39.9\text{ kbps}$$
