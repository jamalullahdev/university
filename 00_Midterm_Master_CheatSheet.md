# CS601 Midterm Master Visual Cheat Sheet & Mnemonics

> **Complete Visual Study Pack:**
> - [01_Intro_Networks_and_Models.md](file:///c:/midterm%20prep/01_Intro_Networks_and_Models.md) *(Modules 001–027)*
> - [02_Signals_Impairments_and_Performance.md](file:///c:/midterm%20prep/02_Signals_Impairments_and_Performance.md) *(Modules 028–053)*
> - [03_Digital_and_Analog_Conversions.md](file:///c:/midterm%20prep/03_Digital_and_Analog_Conversions.md) *(Modules 054–088)*
> - [04_Multiplexing_Media_and_Switching.md](file:///c:/midterm%20prep/04_Multiplexing_Media_and_Switching.md) *(Modules 089–123)*
> - [05_Past_Papers_Objective_MCQs.md](file:///c:/midterm%20prep/05_Past_Papers_Objective_MCQs.md) *(Repeated Midterm MCQs + Explanations)*
> - [06_Past_Papers_Subjective_Questions.md](file:///c:/midterm%20prep/06_Past_Papers_Subjective_Questions.md) *(Repeated Short & Long Questions + Numericals)*

---

## 1. Master Mnemonics (Memorize in 2 Minutes)

| Concept | Mnemonic | Breakdown |
| :--- | :--- | :--- |
| **5 Components** | **"My Sister Reads Many Pages"** | **M**essage, **S**ender, **R**eceiver, **M**edium, **P**rotocol |
| **4 Effectiveness** | **"DAT-J"** | **D**elivery, **A**ccuracy, **T**imeliness, **J**itter |
| **3 Protocol Elements** | **"S-S-T"** | **S**yntax, **S**emantics, **T**iming |
| **3 Network Criteria** | **"P-R-S"** | **P**erformance, **R**eliability, **S**ecurity |
| **OSI 7 Layers (1→7)** | **"Please Do Not Throw Sausage Pizza Away"** | **P**hysical, **D**ata Link, **N**etwork, **T**ransport, **S**ession, **P**resentation, **A**pplication |
| **3 Impairments** | **"A-D-N"** | **A**ttenuation, **D**istortion, **N**oise |
| **4 Noise Types** | **"T-I-C-I"** | **T**hermal, **I**nduced, **C**rosstalk, **I**mpulse |
| **FDM Hierarchy** | **"G-S-M-J"** | **G**roup (12), **S**upergroup (60), **M**astergroup (600), **J**umbogroup (3600) |

---

## 2. Complete Formula Sheet

| Topic | Formula | Exam Trap / Note |
| :--- | :--- | :--- |
| **Mesh Links (Full-Duplex)** | $\text{Links} = \frac{n(n-1)}{2}$ | Ports per device = $n - 1$ |
| **Period & Frequency** | $T = \frac{1}{f}, \quad f = \frac{1}{T}$ | $T$ in seconds, $f$ in Hz |
| **Wavelength** | $\lambda = c \cdot T = \frac{c}{f}$ | $c = 3 \times 10^8\text{ m/s}$ |
| **Bandwidth** | $B = f_{\text{high}} - f_{\text{low}}$ | In Hz |
| **Decibel (Power)** | $\text{dB} = 10 \log_{10} \frac{P_2}{P_1}$ | Negative = loss, Positive = gain |
| **SNR** | $\text{SNR} = \frac{P_{\text{signal}}}{P_{\text{noise}}}, \quad \text{SNR}_{\text{dB}} = 10 \log_{10}(\text{SNR})$ | $\text{SNR} = 10^{\text{SNR}_{\text{dB}} / 10}$ |
| **Nyquist (Noiseless)** | $\text{BitRate} = 2 \times B \times \log_2 L$ | $L$ = signal levels |
| **Shannon (Noisy)** | $C = B \times \log_2(1 + \text{SNR})$ | **Convert $\text{SNR}_{\text{dB}}$ to plain $\text{SNR}$ first!** |
| **Propagation & Transmission** | $t_p = \frac{\text{Distance}}{\text{Speed}}, \quad t_t = \frac{\text{Message Size}}{\text{Bandwidth}}$ | $\text{Latency} = t_p + t_t + t_q + t_{\text{proc}}$ |
| **Bandwidth-Delay Product** | $\text{BDP} = \text{Bandwidth} \times \text{Delay}$ | Max bits in transit on link |
| **Baud / Signal Rate** | $S = c \times N \times \frac{1}{r}$ | $r = \log_2 L$, average $c = \frac{1}{2}$ |
| **PCM Sampling & Bit Rate** | $f_s \ge 2 \times f_{\text{max}}, \quad \text{BitRate} = f_s \times n_b$ | $n_b = \log_2 L$ bits/sample |
