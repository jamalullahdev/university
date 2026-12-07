# CS601 — Part 4: Multiplexing, Transmission Media & Switching (Modules 089–123)

> **Handout Pages:** 133–188 | **Goal:** Master FDM, WDM, TDM (Synchronous & Statistical), Spread Spectrum, Guided/Unguided Media, and Circuit vs. Packet Switching.

---

## 1. Multiplexing & Spread Spectrum (Modules 089–100)

```mermaid
flowchart LR
    I1["Input 1"] --> MUX["MUX (n inputs → 1 link)"]
    I2["Input 2"] --> MUX
    I3["Input 3"] --> MUX
    MUX -->|"1 Shared Link (n channels)"| DEMUX["DEMUX (1 link → n outputs)"]
    DEMUX --> O1["Output 1"]
    DEMUX --> O2["Output 2"]
    DEMUX --> O3["Output 3"]
```

| Technique | Domain | Signal | How It Works & Key Rule |
| :--- | :--- | :--- | :--- |
| **FDM** | Frequency | Analog | Divides link bandwidth into channels separated by **guard bands** (prevents overlap) |
| **WDM** | Wavelength | Optical | Combines multiple light wavelengths in **fiber-optic** cables using prisms |
| **Synchronous TDM** | Time | Digital | Fixed time slots per source; **wastes slots** if a source is idle |
| **Statistical TDM** | Time | Digital | Dynamic slot allocation **on demand**; each slot carries an **address** (no wasted slots) |

### Analog Carrier System (FDM Hierarchy) — Memory Hook: **"G-S-M-J"**
- **Voice Channel:** $4\text{ kHz}$
- **G**roup = **12** voice channels ($48\text{ kHz}$)
- **S**upergroup = **60** voice channels (5 Groups)
- **M**astergroup = **600** voice channels (10 Supergroups)
- **J**umbogroup = **3600** voice channels (6 Mastergroups)

### Spread Spectrum (Security & Anti-Jamming)
- **FHSS (Frequency Hopping):** Signal hops across frequencies using a pseudorandom code.
- **DSSS (Direct Sequence):** Each data bit is replaced by an $n$-bit **chipping code** (e.g., Barker sequence).

---

## 2. Transmission Media (Modules 101–113)

> **Location:** Below the Physical Layer (sometimes called **Layer 0**).

### Guided (Wired) Media
| Medium | Structure | Connectors | Advantages | Disadvantages |
| :--- | :--- | :--- | :--- | :--- |
| **Twisted-Pair (UTP/STP)** | 2 insulated copper wires twisted together (cancels crosstalk) | RJ-45 | Cheap, flexible, easy to install | High attenuation, limited distance/bandwidth |
| **Coaxial Cable** | Copper core + insulator + braided shield + jacket | BNC | Better shielding & higher frequency than twisted-pair | More expensive, bulkier |
| **Fiber-Optic** | Glass/plastic **core** + **cladding** (lower refractive index) + jacket | SC, ST, LC | Huge bandwidth, **immune to EMI**, very low attenuation, long distance | Expensive, fragile, requires skilled installation |

- **Fiber-Optic Propagation Modes:**
  - **Multimode Step-Index:** Light rays bounce at sharp angles (more distortion).
  - **Multimode Graded-Index:** Core density varies smoothly (less distortion).
  - **Single-Mode:** Very narrow core; light travels nearly straight (highest speed & longest distance).

### Unguided (Wireless) Media
| Band | Frequency | Propagation | Key Characteristics |
| :--- | :--- | :--- | :--- |
| **Radio Waves** | $3\text{ kHz} - 1\text{ GHz}$ | **Omnidirectional** | Penetrates walls; ideal for multicasting (AM/FM radio, TV) |
| **Microwaves** | $1\text{ GHz} - 300\text{ GHz}$ | **Unidirectional (LOS)** | Parabolic/horn antennas; needs repeaters; affected by rain |
| **Infrared** | $300\text{ GHz} - 400\text{ THz}$ | **Line-of-Sight (LOS)** | Cannot penetrate walls; short-range indoor use (remotes) |

---

## 3. Switching (Modules 114–123 — Week 9 Overlap)

| Feature | Circuit-Switched | Datagram (Packet-Switched) | Virtual-Circuit (Packet-Switched) |
| :--- | :--- | :--- | :--- |
| **Dedicated Path?** | **Yes** (reserved end-to-end) | **No** (connectionless) | **Logical path** (VCI-based) |
| **Phases** | Setup → Transfer → Teardown | Transfer only | Setup → Transfer → Teardown |
| **Packet Order** | Continuous stream | May arrive **out of order** | Arrives **in order** |
| **Efficiency** | Wastes idle bandwidth | High (shared resources) | High (shared resources) |
| **Example** | Traditional telephone | Internet (IP) | Frame Relay, ATM |
