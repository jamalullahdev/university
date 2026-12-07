# CS601 — Part 1: Introduction, Networks & Protocol Models (Modules 001–027)

> **Handout Pages:** 1–37 | **Goal:** Master every theoretical concept, definition, comparison, and memory hook for Data Communication, Topologies, Internet Standards, TCP/IP, and the OSI Model.

---

## 1. Data Communication Fundamentals (Modules 001–006)

### What is Data Communication?
- **Telecommunication:** Communication at a distance (*tele* = Greek for "far"), including telephony, telegraphy, and television.
- **Data:** Information presented in whatever form is agreed upon by the parties creating and using it.
- **Data Communications:** Exchange of data between two devices via some form of transmission medium (wire cable or wireless).

### Memory Hook 1: The 5 Components — **"My Sister Reads Many Pages"**
1. **M**essage — The information (data) to be communicated (text, numbers, images, audio, video).
2. **S**ender — The device that sends the data message (computer, workstation, phone, video camera).
3. **R**eceiver — The device that receives the message.
4. **M**edium (Transmission Medium) — Physical path by which a message travels (twisted-pair, coax, fiber, radio waves).
5. **P**rotocol — A set of rules that govern data communication (an agreement between communicating devices).

```mermaid
flowchart LR
    S["2. Sender"] -->|"1. Message"| M["4. Transmission Medium"]
    M --> R["3. Receiver"]
    P["5. Protocol (Rules)"] -.->|Governs| S
    P -.->|Governs| R
```

> [!IMPORTANT]
> **Key Elements of a Protocol (S-S-T):**
> - **Syntax:** Structure/format of the data (order in which bits/fields are presented).
> - **Semantics:** Meaning of each section of bits (how a pattern is interpreted and what action to take).
> - **Timing:** **When** data should be sent and **how fast** it can be sent.

### Memory Hook 2: 4 Effectiveness Characteristics — **"DAT-J"**
| Letter | Characteristic | Theory & Real-World Meaning |
| :--- | :--- | :--- |
| **D** | **Delivery** | Data must be delivered to the **correct destination** (intended device/user only). |
| **A** | **Accuracy** | Data must be delivered **accurately**; altered/corrupted data is unusable. |
| **T** | **Timeliness** | Data must be delivered in a **timely manner** (late data in real-time video/audio is useless). |
| **J** | **Jitter** | **Variation in packet arrival time** — uneven delay between packets causes choppy audio/video. |

### Data Representation Forms
- **Text:** Represented as bit patterns (codes); **Unicode** (32-bit, covers all languages) and **ASCII** (first 127 characters of Unicode).
- **Numbers:** Represented directly as binary numbers (not ASCII) to simplify mathematical operations.
- **Images:** Matrix of **pixels** (picture elements); resolution = number of pixels; color represented by **RGB** or **YCM**.
- **Audio:** Continuous (analog) sound waves converted to electrical/digital signals.
- **Video:** Recording/broadcasting of a picture or movie (continuous entity or sequence of images/frames).

### Data Flow Modes (3 Ways Data Travels)
```mermaid
flowchart LR
    subgraph S ["Simplex (1-way)"]
        S1["Keyboard"] -->|Only sends| S2["Monitor"]
    end
    subgraph HD ["Half-Duplex (2-way, 1 at a time)"]
        H1["Walkie-Talkie A"] <-->|Alternating| H2["Walkie-Talkie B"]
    end
    subgraph FD ["Full-Duplex (2-way simultaneously)"]
        F1["Phone A"] -->|Send & Receive| F2["Phone B"]
        F2 -->|Simultaneously| F1
    end
```

---

## 2. Networks, Connections & Topologies (Modules 007–014)

### 3 Network Criteria — **"P-R-S"**
1. **Performance:** Measured by **Transit Time** (time for a message to travel from one device to another) and **Response Time** (elapsed time between inquiry and response). Depends on: number of users, type of transmission medium, hardware capabilities, and software efficiency.
2. **Reliability:** Measured by frequency of failure, time it takes a link to recover from failure, and network's robustness in a catastrophe.
3. **Security:** Protecting data from unauthorized access, protecting data from damage/development, and implementing policies/procedures for recovery from breaches and data losses.

### Types of Connections
- **Point-to-Point:** Dedicated link between **two** devices; entire capacity of the link is reserved for transmission between those two devices (e.g., microwave link, TV remote).
- **Multipoint (Multidrop):** More than two specific devices share a **single** link; capacity is shared **spatially** (several devices use link simultaneously) or **temporally** (time-shared, users take turns).

### Physical Topologies — Complete Comparison
```mermaid
flowchart TD
    Top["Physical Topologies"] --> Mesh["Mesh: Every device has dedicated link to every other"]
    Top --> Star["Star: Every device connects to central Hub/Controller"]
    Top --> Bus["Bus: Single backbone cable + drop lines & taps"]
    Top --> Ring["Ring: Each device connects to 2 neighbors in a loop"]
```

| Feature | Mesh | Star | Bus | Ring |
| :--- | :--- | :--- | :--- | :--- |
| **Links (Full-Duplex)** | $\frac{n(n-1)}{2}$ | $n$ | $1$ backbone + $n$ drop lines | $n$ |
| **I/O Ports / Device** | $n - 1$ | $1$ | $1$ | $2$ |
| **Central Controller?** | No | **Yes (Hub)** | No | No |
| **Fault Tolerance** | **Highest** (1 link down doesn't affect others) | **High** (1 link down only affects 1 device; **Hub failure kills all**) | **Low** (backbone break stops entire network) | **Low** (1 break disables ring unless dual ring) |
| **Privacy / Security** | **Highest** (dedicated links) | Moderate | Low (all devices see signal) | Low |
| **Main Disadvantage** | Expensive cabling & I/O ports | Single point of failure (Hub) | Difficult fault isolation, signal reflection | Unidirectional, break disables ring |

### Categories of Networks
- **LAN (Local Area Network):** Privately owned, connects hosts in a single office, building, or campus (up to a few km). Hosts have unique identifiers/addresses.
- **WAN (Wide Area Network):** Spans a large geographical area (town, state, country, world). Interconnects **connecting devices** (switches, routers, modems), not just hosts. Usually owned/leased by communication companies.
  - **Point-to-Point WAN:** Connects two communicating devices through a transmission medium.
  - **Switched WAN:** Network with more than two ends (backbone of today's global Internet).
- **MAN (Metropolitan Area Network):** Size between LAN and WAN; covers a town or city (e.g., cable TV network).
- **Internetwork (Internet):** Two or more networks connected together (via routers/gateways).

---

## 3. The Internet & Standards (Modules 015–017)

- **Internet Hierarchy:** End users $\rightarrow$ **Local ISPs** $\rightarrow$ **Regional ISPs** $\rightarrow$ **Backbone ISPs** (connected via **Peering Points / IXPs**).
- **Types of Standards:**
  - **De facto** (*"by fact"*): Standards not approved by an organized body, adopted through widespread use (e.g., QWERTY keyboard).
  - **De jure** (*"by law"*): Standards legislated by an officially recognized body.
- **Key Internet Organizations:**
  - **ISOC** (Internet Society) — Promotes open development/evolution of Internet.
  - **IAB** (Internet Architecture Board) — Technical advisor to ISOC.
  - **IETF** (Internet Engineering Task Force) — Develops Internet standards (**RFCs** — Request for Comments).
  - **IRTF** (Internet Research Task Force) — Long-term research topics.
  - **ICANN** (Internet Corporation for Assigned Names and Numbers) — Manages domain names and IP addresses.

---

## 4. Protocol Layering, TCP/IP & OSI Model (Modules 018–027)

### Two Principles of Protocol Layering
1. **Bidirectional Communication:** Each layer must perform two opposite tasks, one in each direction (e.g., Layer 3 at sender encapsulates/routes; Layer 3 at receiver decapsulates).
2. **Identical Objects:** The two objects under each layer at both sites must be identical (e.g., Layer 4 at sender and receiver both handle **segments**).

### Encapsulation & Decapsulation (Visual Flow)
```text
Sender (Encapsulation - top to bottom)        Receiver (Decapsulation - bottom to top)
[ Application ]  Message (M)                  [ Application ]  Message (M)
       |                                             ^
[ Transport   ]  [H4 | M]  (Segment)          [ Transport   ]  Strips H4
       |                                             ^
[ Network     ]  [H3 | H4 | M] (Datagram)     [ Network     ]  Strips H3
       |                                             ^
[ Data Link   ]  [H2 | H3 | H4 | M | T2]      [ Data Link   ]  Strips H2 & T2
       |              (Frame)                        ^
[ Physical    ]  010110101... (Bits) -------->[ Physical    ]  Receives Bits
```

### Memory Hook 3: OSI 7 Layers — **"Please Do Not Throw Sausage Pizza Away"**
*(Bottom to Top: Physical → Data Link → Network → Transport → Session → Presentation → Application)*

| # | OSI Layer | TCP/IP Layer | PDU | Addressing | Core Theoretical Responsibilities |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **7** | **Application** | **5. Application** | Message | URL / Email | User interface & network services (HTTP, FTP, SMTP, DNS) |
| **6** | **Presentation** | *(in Application)* | Message | — | **Translation** (encoding), **Encryption/Decryption**, **Compression** |
| **5** | **Session** | *(in Application)* | Message | — | **Dialog control** (half/full-duplex) & **Synchronization** (checkpoints) |
| **4** | **Transport** | **4. Transport** | Segment | **Port #** | **Process-to-process** delivery, segmentation, flow & error control (TCP, UDP) |
| **3** | **Network** | **3. Network** | Packet | **IP Address** | **Host-to-host** (source-to-destination) delivery, logical addressing, **routing** |
| **2** | **Data Link** | **2. Data Link** | Frame | **MAC Address** | **Node-to-node** (hop-to-hop) delivery, framing, physical addressing, access/error control |
| **1** | **Physical** | **1. Physical** | Bits | — | Raw **bit** transmission, voltage/light levels, bit rate, synchronization, topology |
