# CS601 — Past Papers: Objective MCQs Bank (Midterm)

> **Source Basis:** Repeated VU CS601 Midterm MCQ patterns (Moaaz, Junaid, Waqar, and VU Handouts Modules 001–123).  
> **Tip:** Try answering each question before checking the **Answer & Explanation**!

---

## Section A: Intro, Networks & Topologies (Modules 001–017)

1. **Which characteristic of a data communication system refers to the variation in packet arrival time?**  
   A) Delivery &nbsp; B) Accuracy &nbsp; C) Timeliness &nbsp; D) Jitter  
   - **Answer:** **D) Jitter** — Uneven delay between packets causes choppy audio/video.

2. **In ______ mode, communication is unidirectional; only one of the two devices can transmit.**  
   A) Simplex &nbsp; B) Half-Duplex &nbsp; C) Full-Duplex &nbsp; D) Automatic  
   - **Answer:** **A) Simplex** (e.g., keyboard to monitor).

3. **For $n = 6$ devices in a full-duplex Mesh topology, how many physical links are required?**  
   A) 6 &nbsp; B) 12 &nbsp; C) 15 &nbsp; D) 30  
   - **Answer:** **C) 15** — Formula: $\frac{n(n-1)}{2} = \frac{6 \times 5}{2} = 15$.

4. **Which topology has a single point of failure at the central controller (hub)?**  
   A) Mesh &nbsp; B) Star &nbsp; C) Bus &nbsp; D) Ring  
   - **Answer:** **B) Star** — If the hub fails, the entire network goes down.

5. **Standards legislated by an officially recognized body are called ______ standards.**  
   A) De facto &nbsp; B) De jure &nbsp; C) Proprietary &nbsp; D) Open  
   - **Answer:** **B) De jure** (*"by law"*); *de facto* means *"by fact"* (widespread adoption).

---

## Section B: OSI Model & TCP/IP Suite (Modules 018–027)

6. **Which OSI layer is responsible for process-to-process delivery?**  
   A) Physical &nbsp; B) Data Link &nbsp; C) Network &nbsp; D) Transport  
   - **Answer:** **D) Transport** (uses **port numbers**).

7. **The Data Link Layer encapsulates packets into ______.**  
   A) Bits &nbsp; B) Frames &nbsp; C) Segments &nbsp; D) Datagrams  
   - **Answer:** **B) Frames** (adds both a header and a trailer).

8. **Translation, encryption, and compression are functions of which OSI layer?**  
   A) Session &nbsp; B) Presentation &nbsp; C) Application &nbsp; D) Network  
   - **Answer:** **B) Presentation** (Layer 6).

9. **Logical addressing (IP) and routing are responsibilities of the ______ layer.**  
   A) Data Link &nbsp; B) Network &nbsp; C) Transport &nbsp; D) Physical  
   - **Answer:** **B) Network** (Layer 3).

---

## Section C: Signals, Impairments & Data Rate (Modules 028–053)

10. **A pure sine wave in a frequency-domain plot is represented by:**  
    A) A smooth curve &nbsp; B) A single vertical spike &nbsp; C) A square wave &nbsp; D) Multiple spikes  
    - **Answer:** **B) A single vertical spike** at its frequency $f$.

11. **If a periodic signal has a frequency of $100\text{ Hz}$, what is its period $T$?**  
    A) $0.1\text{ s}$ &nbsp; B) $0.01\text{ s}$ &nbsp; C) $10\text{ s}$ &nbsp; D) $100\text{ s}$  
    - **Answer:** **B) $0.01\text{ s}$** — $T = \frac{1}{f} = \frac{1}{100} = 0.01\text{ s}$.

12. **Which type of noise is caused by the random motion of electrons in a wire?**  
    A) Induced noise &nbsp; B) Crosstalk &nbsp; C) Thermal noise &nbsp; D) Impulse noise  
    - **Answer:** **C) Thermal noise** (increases with temperature).

13. **Which formula gives the theoretical maximum bit rate for a *noiseless* channel?**  
    A) Shannon Capacity &nbsp; B) Nyquist Bit Rate &nbsp; C) Ohm's Law &nbsp; D) Fourier Transform  
    - **Answer:** **B) Nyquist Bit Rate** ($\text{BitRate} = 2 B \log_2 L$).

14. **In Shannon's capacity formula $C = B \log_2(1 + \text{SNR})$, if $\text{SNR}_{\text{dB}} = 20\text{ dB}$, what is $\text{SNR}$?**  
    A) 20 &nbsp; B) 100 &nbsp; C) 200 &nbsp; D) 1000  
    - **Answer:** **B) 100** — $\text{SNR} = 10^{20/10} = 10^2 = 100$.

---

## Section D: Line Coding, PCM & Modulation (Modules 054–088)

15. **Which line coding scheme has NO DC component and is self-synchronizing?**  
    A) Unipolar NRZ &nbsp; B) Polar NRZ-L &nbsp; C) Manchester &nbsp; D) Bipolar AMI  
    - **Answer:** **C) Manchester** (always has a mid-bit transition).

16. **In Bipolar AMI, a binary `0` is represented by:**  
    A) Positive voltage &nbsp; B) Negative voltage &nbsp; C) Zero voltage &nbsp; D) Alternating voltage  
    - **Answer:** **C) Zero voltage** (`1`s alternate between $+V$ and $-V$).

17. **B8ZS scrambling replaces ______ consecutive zeros with a special violation pattern.**  
    A) 3 &nbsp; B) 4 &nbsp; C) 6 &nbsp; D) 8  
    - **Answer:** **D) 8** (`000VB0VB`); **HDB3** replaces **4** consecutive zeros.

18. **According to the Nyquist Sampling Theorem, the sampling rate $f_s$ must be at least:**  
    A) $f_{\text{max}}$ &nbsp; B) $2 f_{\text{max}}$ &nbsp; C) $f_{\text{max}} / 2$ &nbsp; D) $4 f_{\text{max}}$  
    - **Answer:** **B) $2 f_{\text{max}}$** (twice the highest frequency).

19. **Which digital-to-analog modulation technique varies *both* amplitude and phase?**  
    A) ASK &nbsp; B) FSK &nbsp; C) PSK &nbsp; D) QAM  
    - **Answer:** **D) QAM** (Quadrature Amplitude Modulation).

---

## Section E: Multiplexing, Media & Switching (Modules 089–123)

20. **In FDM, channels are separated by unused frequency strips called:**  
    A) Time slots &nbsp; B) Guard bands &nbsp; C) Cladding &nbsp; D) Chips  
    - **Answer:** **B) Guard bands** (to prevent overlapping/interference).

21. **Which multiplexing technique is used for optical (light) signals in fiber-optic cables?**  
    A) FDM &nbsp; B) WDM &nbsp; C) Synchronous TDM &nbsp; D) Statistical TDM  
    - **Answer:** **B) WDM** (Wavelength-Division Multiplexing).

22. **Which guided medium is completely immune to electromagnetic interference (EMI)?**  
    A) UTP &nbsp; B) STP &nbsp; C) Coaxial cable &nbsp; D) Fiber-optic cable  
    - **Answer:** **D) Fiber-optic cable** (uses light, not electricity).

23. **Which wireless band is *omnidirectional* and can penetrate walls?**  
    A) Radio waves &nbsp; B) Microwaves &nbsp; C) Infrared &nbsp; D) Laser  
    - **Answer:** **A) Radio waves** ($3\text{ kHz} - 1\text{ GHz}$).

24. **In which packet-switched network do all packets follow the same pre-established path in order?**  
    A) Datagram &nbsp; B) Virtual-Circuit &nbsp; C) Circuit-Switched &nbsp; D) Broadcast  
    - **Answer:** **B) Virtual-Circuit** (uses VCI).
