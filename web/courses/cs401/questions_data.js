window.CS401_MCQS = [
  {
    "p": 1,
    "q": "Suppose AL contains 5 decimal then after two left shifts produces the value as",
    "o": [
      "5",
      "10",
      "15",
      "20"
    ],
    "a": 3,
    "e": "Correct Answer: 20. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 5,
    "q": "In graphics mode a location in video memory corresponds to a _____________ on the screen.",
    "o": [
      "line",
      "dot",
      "circle",
      "rectangle"
    ],
    "a": 1,
    "e": "Correct Answer: dot. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Creation of threads can be",
    "o": [
      "static",
      "dynamic",
      "easy",
      "difficult"
    ],
    "a": 1,
    "e": "Correct Answer: dynamic. — Dynamic thread creation initializes a Process Control Block (PCB) storing saved registers/state and links it so the timer-driven scheduler gives each thread CPU turns.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The thread registration code initializes the PCB and adds it to the linked list so that the __________ will give it a turn.",
    "o": [
      "assembler",
      "scheduler",
      "linker",
      "debugger"
    ],
    "a": 1,
    "e": "Correct Answer: scheduler. — Dynamic thread creation initializes a Process Control Block (PCB) storing saved registers/state and links it so the timer-driven scheduler gives each thread CPU turns.",
    "verified": true
  },
  {
    "p": 5,
    "q": "VESA VBE 2.0 is a standard for",
    "o": [
      "High resolution Mode",
      "Low resolution Mode",
      "Medium resolution Mode",
      "Very High resolution Mode"
    ],
    "a": 0,
    "e": "Correct Answer: High resolution Mode. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Which of the following gives the more logical view of the storage medium",
    "o": [
      "BIOS",
      "DOS",
      "Both",
      "None"
    ],
    "a": 1,
    "e": "Correct Answer: DOS. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 1,
    "q": "Which of the following IRQs is derived by a key board?",
    "o": [
      "IRQ 0",
      "IRQ 1",
      "IRQ 2",
      "IRQ 3"
    ],
    "a": 1,
    "e": "Correct Answer: IRQ 1. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which of the following IRQs is used for Floppy disk derive?",
    "o": [
      "IRQ 4",
      "IRQ 5",
      "IRQ 6",
      "IRQ 7"
    ],
    "a": 2,
    "e": "Correct Answer: IRQ 6. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which of the following pins of a parallel port connector are grounded?",
    "o": [
      "10-18",
      "18-25",
      "25-32",
      "32-39"
    ],
    "a": 1,
    "e": "Correct Answer: 18-25. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The physical address of IDT( Interrupt Descriptor Table) is stored in _______",
    "o": [
      "GDTR",
      "IDTR",
      "IVT",
      "IDTT"
    ],
    "a": 1,
    "e": "Correct Answer: IDTR. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In NASM an imported symbol is declared with the ............................ while and exported symbol is declared with the............................",
    "o": [
      "Global directive, External directive",
      "External directive, Global directive",
      "Home Directive, Foreign Directive",
      "Foreign Directive, Home Directive"
    ],
    "a": 1,
    "e": "Correct Answer: External directive, Global directive. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "In 68K processors there is a ........................ program counter (PC) that holds the address of currently executing instruction",
    "o": [
      "8bit",
      "16bit",
      "32bit",
      "64bit"
    ],
    "a": 2,
    "e": "Correct Answer: 32bit. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "To reserve 8-bits in memory ___ directive is used.",
    "o": [
      "db",
      "dw",
      "dn",
      "dd"
    ],
    "a": 0,
    "e": "Correct Answer: db. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "In the “mov ax, 5” 5 is the __________ operand.",
    "o": [
      "source",
      "destination",
      "memory",
      "register"
    ],
    "a": 0,
    "e": "Correct Answer: source. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 4,
    "q": "RETF will pop the segment address in the",
    "o": [
      "CS register",
      "DS register",
      "SS register",
      "ES register"
    ],
    "a": 0,
    "e": "Correct Answer: CS register. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "For the execution of the instruction “DIV BL”, the implied dividend will be stored in",
    "o": [
      "AX",
      "BX",
      "CX",
      "DX"
    ],
    "a": 0,
    "e": "Correct Answer: AX. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "When a number is divided by zero ”A Division by 0” interrupt is generated. Which instruction is used for this purpose",
    "o": [
      "INT 0",
      "INT 1",
      "INT 2",
      "This interrupt is generated automatically"
    ],
    "a": 3,
    "e": "Correct Answer: This interrupt is generated automatically. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "INT 21 service 01H is used to read character from standard input with echo. It returns the result in ______ register.",
    "o": [
      "AL",
      "BL",
      "CL",
      "BH"
    ],
    "a": 0,
    "e": "Correct Answer: AL. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "BIOS sees the disks as",
    "o": [
      "logical storage",
      "raw storage",
      "in the form of sectors only",
      "in the form of tracks only"
    ],
    "a": 1,
    "e": "Correct Answer: raw storage. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, which pin number is assigned to CD (Carrier Detect)?",
    "o": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 0,
    "e": "Correct Answer: 1. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, Signal ground is assigned on pin number",
    "o": [
      "4",
      "5",
      "6",
      "3"
    ],
    "a": 1,
    "e": "Correct Answer: 5. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "In 9pin DB 9, RI (Ring Indicator) is assigned on pin number",
    "o": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 3,
    "e": "Correct Answer: 9. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Motorola 68K processors have....................... 23bit general purpose registers.",
    "o": [
      "4",
      "8",
      "16",
      "32"
    ],
    "a": 2,
    "e": "Correct Answer: 16. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 1,
    "q": "When two devices in the system want to use the same IRQ line then what will happen?",
    "o": [
      "An IRQ Collision",
      "An IRQ Conflict",
      "An IRQ Crash",
      "An IRQ Blockage"
    ],
    "a": 1,
    "e": "Correct Answer: An IRQ Conflict. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In the instruction MOV AX, 5 the number of operands are",
    "o": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "e": "Correct Answer: 2. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Which flags are NOT used for mathematical operations ?",
    "o": [
      "Carry, Interrupt and Trap flag.",
      "Direction, Interrupt and Trap flag.",
      "Direction, Overflow and Trap flag.",
      "Direction, Interrupt and Sign flag."
    ],
    "a": 1,
    "e": "Correct Answer: Direction, Interrupt and Trap flag.. — . — . — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 4,
    "q": "The physical address of the stack is obtained by",
    "o": [
      "SS:SI combination",
      "SS:SP combination",
      "ES:BP combination",
      "ES:SP combination"
    ],
    "a": 1,
    "e": "Correct Answer: SS:SP combination. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "Value of AH in the write Graphics pixel service is",
    "o": [
      "0Ch",
      "0Bh",
      "1Ch",
      "2Ch"
    ],
    "a": 0,
    "e": "Correct Answer: 0Ch. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Threads can have function calls, parameters and __________ variables.",
    "o": [
      "global",
      "local",
      "legal",
      "illegal"
    ],
    "a": 1,
    "e": "Correct Answer: local. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 4,
    "q": "How many prevalent calling conventions do exist",
    "o": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "e": "Correct Answer: 2. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "The serial port connection is a ------------------ connector",
    "o": [
      "9pin DB 9",
      "8pin DB 9",
      "3pin DB 9",
      "9pin DB 5"
    ],
    "a": 0,
    "e": "Correct Answer: 9pin DB 9. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 1,
    "q": "In STOSB instruction, when DF is clear, SI is",
    "o": [
      "Incremented by 1",
      "Incremented by 2",
      "Decremented by 1",
      "Decremented by 2"
    ],
    "a": 0,
    "e": "Correct Answer: Incremented by 1. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "After the execution of STOSW the CX will be",
    "o": [
      "Decremented by 1",
      "Decremented by 2",
      "Incremented by 1",
      "Incremented by 2"
    ],
    "a": 0,
    "e": "Correct Answer: Decremented by 1. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which of the following IRQs is connected to serial port COM 1?",
    "o": [
      "IRQ 4",
      "IRQ 5",
      "IRQ 6",
      "IRQ 7"
    ],
    "a": 0,
    "e": "Correct Answer: IRQ 4. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "Assembly language is:",
    "o": [
      "Low-level programming language",
      "High-level programming language",
      "Also known as machine language",
      "Not considered closer to the computer"
    ],
    "a": 0,
    "e": "Correct Answer: Low-level programming language. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The number of bits required to access 1MB of memory are",
    "o": [
      "16 bits",
      "32 bits",
      "Depends on the processor architecture",
      "20 bits"
    ],
    "a": 2,
    "e": "Correct Answer: Depends on the processor architecture. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In STOSB instruction, SI is decremented or incremented by",
    "o": [
      "3",
      "2",
      "1",
      "4"
    ],
    "a": 2,
    "e": "Correct Answer: 1. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 5,
    "q": "In programmable interrupt controller, which of the following ports is referred as a control port.",
    "o": [
      "19",
      "20",
      "21",
      "22"
    ],
    "a": 1,
    "e": "Correct Answer: 20. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 3,
    "q": "In device attribute word, which of the following bit decides whether it is a character device or a block device",
    "o": [
      "Bit 12",
      "Bit 13",
      "Bit 14",
      "Bit 15"
    ],
    "a": 3,
    "e": "Correct Answer: Bit 15. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, which pin number is assigned to CTS (Clear To Send) ?",
    "o": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 2,
    "e": "Correct Answer: 8. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, which pin number is assigned to RD (Received Data) ?",
    "o": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 1,
    "e": "Correct Answer: 2. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 5,
    "q": "VESA(Video Electronics Standards Association) organizes 16 color bits for every pixel in",
    "o": [
      "5:5:5 format",
      "5:6:5 format",
      "6:5:6 format",
      "5:6:7 format"
    ],
    "a": 1,
    "e": "Correct Answer: 5:6:5 format. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Programmable Interrupt Controller (PIC) has",
    "o": [
      "One input signals and eight output signals",
      "One input signal and one output signal",
      "Eight input signals and one output signals",
      "Eight input signals and eight output signals"
    ],
    "a": 2,
    "e": "Correct Answer: Eight input signals and one output signals. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 5,
    "q": "Video services are classified into...................... broad categories.",
    "o": [
      "5",
      "4",
      "3",
      "2"
    ],
    "a": 3,
    "e": "Correct Answer: 2. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 4,
    "q": "SP is associated with…………. By default",
    "o": [
      "SS",
      "DS",
      "CS",
      "ES"
    ],
    "a": 0,
    "e": "Correct Answer: SS. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which bit of the attributes byte represents the red component of foreground color",
    "o": [
      "5",
      "4",
      "3",
      "2"
    ],
    "a": 3,
    "e": "Correct Answer: 2. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "An 8 x 16 font is stored in ______________ bytes.",
    "o": [
      "2",
      "4",
      "8",
      "16 rep"
    ],
    "a": 3,
    "e": "Correct Answer: 16 rep. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 5,
    "q": "In DOS input buffer, the number of characters actually read on return is stored in ___________ byte.",
    "o": [
      "third",
      "fourth",
      "first",
      "second rep"
    ],
    "a": 3,
    "e": "Correct Answer: second rep. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 1,
    "q": "In STOSW instruction, when DF is clear, SI is",
    "o": [
      "Incremented by 1",
      "Incremented by 2",
      "Decremented by 1",
      "Decremented by 2"
    ],
    "a": 1,
    "e": "Correct Answer: Incremented by 2. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Which of the following interrupts is Non maskable interrupt",
    "o": [
      "INT 2",
      "INT 3",
      "INT 0",
      "INT 1"
    ],
    "a": 0,
    "e": "Correct Answer: INT 2. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which of the following IRQs is connected to serial port COM 2?",
    "o": [
      "IRQ 0",
      "IRQ 1",
      "IRQ 2",
      "IRQ 3"
    ],
    "a": 3,
    "e": "Correct Answer: IRQ 3. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "The time interval between two timer ticks is?",
    "o": [
      "40ms",
      "45ms",
      "50ms",
      "55ms"
    ],
    "a": 3,
    "e": "Correct Answer: 55ms. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In 68K processors there is a 32bit ...................... that holds the address of currently executing instruction",
    "o": [
      "Program counter",
      "Stack pointer",
      "Register",
      "Stack"
    ],
    "a": 0,
    "e": "Correct Answer: Program counter. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Single step interrupt is",
    "o": [
      "Hardware interrupt",
      "Like divide by zero interrupt",
      "Like divide by 1 interrupt",
      "Software interrupt"
    ],
    "a": 1,
    "e": "Correct Answer: Like divide by zero interrupt. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Types of jump are:",
    "o": [
      "short, near",
      "short, near, far",
      "near, far",
      "short, far"
    ],
    "a": 1,
    "e": "Correct Answer: short, near, far. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "MS DOS uses ____ display mode.",
    "o": [
      "Character based",
      "Graphics based",
      "Numeric based",
      "Console based"
    ],
    "a": 0,
    "e": "Correct Answer: Character based. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 1,
    "q": "Which of the following IRQs is derived by a timer device?",
    "o": [
      "IRQ 0",
      "IRQ 1",
      "IRQ 2",
      "IRQ 3"
    ],
    "a": 0,
    "e": "Correct Answer: IRQ 0. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, which pin number is assigned to DSR (DataSet Ready) ?",
    "o": [
      "4",
      "5",
      "6",
      "7"
    ],
    "a": 2,
    "e": "Correct Answer: 6. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 2,
    "q": "In 9pin DB 9, which pin number is assigned to TD (Transmitted Data) ?",
    "o": [
      "1",
      "2",
      "3",
      "4"
    ],
    "a": 2,
    "e": "Correct Answer: 3. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "8088 is a ...........................",
    "o": [
      "16 bit processor",
      "32 bit processor",
      "64 bit processor",
      "128 bit processor"
    ],
    "a": 0,
    "e": "Correct Answer: 16 bit processor. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The table index (TI) is set to _____ to access the GDT (Global Descriptor Table).",
    "o": [
      "1",
      "0",
      "-1",
      "-2"
    ],
    "a": 1,
    "e": "Correct Answer: 0. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 1,
    "q": "The first instruction of “COM” file must be at offset:",
    "o": [
      "0x0010",
      "0x0100",
      "0x1000",
      "0x0000"
    ],
    "a": 1,
    "e": "Correct Answer: 0x0100. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The execution of the instruction “mov word [ES : 0], 0x0741” will print character “A” on screen , background color of the screen will be",
    "o": [
      "Black",
      "White",
      "Red",
      "Blue"
    ],
    "a": 0,
    "e": "Correct Answer: Black. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 1,
    "q": "The iAPX888 architecture consists of register.",
    "o": [
      "12",
      "14",
      "16",
      "18"
    ],
    "a": 2,
    "e": "Correct Answer: 16. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "One screen location corresponds to a",
    "o": [
      "Byte",
      "Word",
      "Double byte",
      "First decremented and then element copied on to the stack"
    ],
    "a": 3,
    "e": "Correct Answer: First decremented and then element copied on to the stack. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "one Each screen location corresponds to a word, the lower byte of this word contains _",
    "o": [
      "The character code",
      "The attribute byte",
      "The parameters",
      "The dimensions"
    ],
    "a": 0,
    "e": "Correct Answer: The character code. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "When two 16bit numbers are added the answer can be 17 bits long, this extra bit that won’t fit in the target register is placed in the where it can be used and tested",
    "o": [
      "carry flag",
      "Parity Flag",
      "Auxiliary Carry",
      "Zero Flag"
    ],
    "a": 0,
    "e": "Correct Answer: carry flag. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Only instructions allow moving data from memory to memory.",
    "o": [
      "string",
      "word",
      "indirect",
      "stack"
    ],
    "a": 0,
    "e": "Correct Answer: string. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "When a 16 bit number is divided by an 8 bit number, the quotient will be in",
    "o": [
      "AL",
      "AX",
      "AH",
      "DX"
    ],
    "a": 0,
    "e": "Correct Answer: AL. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "AL-Past Paper INSTITUTE OF GROUP one Which bit of the attributes byte represents the red component of background color ?",
    "o": [
      "3",
      "4",
      "5",
      "6"
    ],
    "a": 3,
    "e": "Correct Answer: 6. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "| 0 |--›| 1 | 1 | 0 | 1 | 0 | 0 | 0 | --›| C | is a example of",
    "o": [
      "Shl",
      "sar",
      "Shr",
      "Sal"
    ],
    "a": 2,
    "e": "Correct Answer: Shr. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 4,
    "q": "allow changing specific processor behaviors and are used to play with it.",
    "o": [
      "Special Instructions",
      "Data Movement Instructions",
      "Program Control Instructions",
      "Arithmetic and Logic Instructions"
    ],
    "a": 0,
    "e": "Correct Answer: Special Instructions. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "8088 is a 16bit processor with its accumulator and all registers of .",
    "o": [
      "32 bits",
      "6 bits",
      "16 bits",
      "64 bits"
    ],
    "a": 2,
    "e": "Correct Answer: 16 bits. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "decrements SP (the stack pointer) by two and then transfers a word from the source operand to the top of stack",
    "o": [
      "PUSH",
      "POP",
      "CALL",
      "RET"
    ],
    "a": 0,
    "e": "Correct Answer: PUSH. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "In the Rotate Right Operation every bit moves one position to right and the bit dropped from the right is inserted at the left and: AL-Past Paper TECH INSTITUTE",
    "o": [
      "Dropped in CF",
      "moves to AL",
      "Don’t go anywhere.",
      "DF"
    ],
    "a": 0,
    "e": "Correct Answer: Dropped in CF. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The iAPX88 processor supports modes of memory access.",
    "o": [
      "5",
      "6",
      "7",
      "8"
    ],
    "a": 2,
    "e": "Correct Answer: 7. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "Stack is a _ that behaves in a first in last out manner.",
    "o": [
      "Program",
      "data structure",
      "Heap",
      "None of the Given"
    ],
    "a": 1,
    "e": "Correct Answer: data structure. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "The clear screen operation initialize whole block of memory",
    "o": [
      "0741",
      "0417",
      "0714",
      "0174, 0720"
    ],
    "a": 3,
    "e": "Correct Answer: 0174, 0720. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "A 32 Bit processor has accumulator of ---------",
    "o": [
      "8 bit",
      "16 bit",
      "32 bit",
      "64 bit"
    ],
    "a": 2,
    "e": "Correct Answer: 32 bit. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "To transfer control back the RET instruction take",
    "o": [
      "1 argument",
      "1 argument",
      "3 arguments (Not sure)",
      "No arguments"
    ],
    "a": 2,
    "e": "Correct Answer: 3 arguments (Not sure). — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 4,
    "q": "RET is executed, it recovers the values from",
    "o": [
      "Register",
      "Stack",
      "Data segment",
      "Code segment"
    ],
    "a": 1,
    "e": "Correct Answer: Stack. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 1,
    "q": "To convert any digit to its ASCII representation",
    "o": [
      "Add 0x30 in the digit",
      "Subtract 0x30 from the digit",
      "Add 0x61 in the digit",
      "Subtract 0x61 from the digit"
    ],
    "a": 0,
    "e": "Correct Answer: Add 0x30 in the digit. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 4,
    "q": "The prevalent convention in most high level languages is stack clearing by the",
    "o": [
      "Caller",
      "Callee",
      "RET",
      "Stack"
    ],
    "a": 1,
    "e": "Correct Answer: Callee. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 2,
    "q": "After execution of JCXZ instruction CX will changed with flag affect.",
    "o": [
      "CF",
      "OF",
      "DF",
      "None of Above"
    ],
    "a": 3,
    "e": "Correct Answer: None of Above. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Execution of the instruction “mov word [ES : 0], 0x0741” will print",
    "o": [
      "“A” appear on the top left of screen",
      "“A” appear on the top right of screen",
      "“A” appear on the center of screen",
      "“A” appear on the bottom left of screen"
    ],
    "a": 0,
    "e": "Correct Answer: “A” appear on the top left of screen. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 3,
    "q": "After the execution of SAR instruction",
    "o": [
      "The msb is replaced by a 0",
      "The msb is replaced by 1",
      "The msb retains its original value",
      "The msb is replaced by the value of CF"
    ],
    "a": 3,
    "e": "Correct Answer: The msb is replaced by the value of CF. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 4,
    "q": "RETF will pop the offset in the",
    "o": [
      "BP",
      "IP",
      "SP",
      "SI"
    ],
    "a": 1,
    "e": "Correct Answer: IP. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Far” jump is not position relative but is _ AL-Past Paper TECH INSTITUTE",
    "o": [
      "memory dependent",
      "Absolute",
      "Temporary",
      "indirect"
    ],
    "a": 1,
    "e": "Correct Answer: Absolute. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 4,
    "q": "After the execution of instruction “RET 2”",
    "o": [
      "SP is incremented by 2",
      "SP is decremented by 2",
      "SP is incremented by 4",
      "SP is decremented by 4"
    ],
    "a": 2,
    "e": "Correct Answer: SP is incremented by 4. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "DIV instruction has",
    "o": [
      "Two forms",
      "Three forms",
      "Four forms",
      "Five forms"
    ],
    "a": 0,
    "e": "Correct Answer: Two forms. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "When the operand of DIV instruction is of 16 bits then implied dividend will be of",
    "o": [
      "8 bits",
      "16 bits",
      "32 bits",
      "64 bits"
    ],
    "a": 0,
    "e": "Correct Answer: 8 bits. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "After the execution of MOVS instruction which of the following registers are updated:",
    "o": [
      "SI only",
      "DI only",
      "SI and DI only",
      "SI, DI and BP only"
    ],
    "a": 2,
    "e": "Correct Answer: SI and DI only. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "In the word designated for one screen location, the higher address contains",
    "o": [
      "The character code",
      "The attribute byte",
      "The parameters",
      "The dimensions"
    ],
    "a": 1,
    "e": "Correct Answer: The attribute byte. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "If the address of memory location Num1 is 0117 and its content is 0005 then after execution of the instruction “ mov bx, Num1” bx will contain",
    "o": [
      "0005",
      "0117",
      "Num1",
      "1701"
    ],
    "a": 1,
    "e": "Correct Answer: 0117. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In STOS instruction, the implied source will always be in",
    "o": [
      "AL or AX registers",
      "DL or DX registers",
      "BL or BX registers",
      "CL or CX registers"
    ],
    "a": 0,
    "e": "Correct Answer: AL or AX registers. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which is the unidirectional bus ? (I) Control Bus (II) Data Bus (III) Address Bus",
    "o": [
      "I only",
      "II only",
      "III only",
      "I and II only"
    ],
    "a": 2,
    "e": "Correct Answer: III only. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 2,
    "q": "After the execution of REP instruction CX will be decremented then which of the following flags will be affected?",
    "o": [
      "CF",
      "OF",
      "DF",
      "No flags will be affected"
    ],
    "a": 3,
    "e": "Correct Answer: No flags will be affected. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "which bit sets the character \"blinking\" on the screen?",
    "o": [
      "5",
      "6",
      "7",
      "8"
    ],
    "a": 2,
    "e": "Correct Answer: 7. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "If we want to divide a signed number by 2, this operation can better be accomplished by",
    "o": [
      "SHR",
      "SAR",
      "SHL",
      "SAL"
    ],
    "a": 1,
    "e": "Correct Answer: SAR. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 3,
    "q": "mov ax,5 has",
    "o": [
      "1 operand",
      "2 opeand",
      "3 operand",
      "4 opeand"
    ],
    "a": 1,
    "e": "Correct Answer: 2 opeand. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 1,
    "q": "REP will always",
    "o": [
      "Increment CX by 1",
      "Increment CX by 2",
      "Decrement CX by 1",
      "Decrement CX by 2"
    ],
    "a": 2,
    "e": "Correct Answer: Decrement CX by 1. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Index registers are used to store",
    "o": [
      "Data",
      "Intermediate result",
      "Address",
      "Both data and addresses"
    ],
    "a": 2,
    "e": "Correct Answer: Address. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "The bits of the _ work independently and individually",
    "o": [
      "index register",
      "base register",
      "flags register",
      "accumulator"
    ],
    "a": 2,
    "e": "Correct Answer: flags register. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The instruction ADC has Operand(s)",
    "o": [
      "0",
      "1",
      "2",
      "3"
    ],
    "a": 3,
    "e": "Correct Answer: 3. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In assembly the CX register is used normally as a register.",
    "o": [
      "source",
      "counter",
      "index",
      "pointer"
    ],
    "a": 1,
    "e": "Correct Answer: counter. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "When a 32 bit number is divided by a 16 bit number, the quotient will be stored in AL-Past Paper TECH INSTITUTE",
    "o": [
      "AX",
      "BX",
      "CX",
      "DX"
    ],
    "a": 0,
    "e": "Correct Answer: AX. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 2,
    "q": "CMPS instruction subtracts the source location to the destination location. Destination location always lies in",
    "o": [
      "DS:SI",
      "DS:DI",
      "ES:SI",
      "ES:DI"
    ],
    "a": 3,
    "e": "Correct Answer: ES:DI. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "If “BB” is the OPCODE of the instruction which states to “move a constant value to AX register”, the hexadecimal representation (Using little Endian notation) of the instruction “Mov AX,336” (“150” in hexadecimal number system) will be:",
    "o": [
      "0xBB0150",
      "0x5001BB",
      "0x01BB50",
      "0xBB5001"
    ],
    "a": 3,
    "e": "Correct Answer: 0xBB5001. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "one The maximum parameters a subroutine can receive (with the help of registers) are",
    "o": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 1,
    "e": "Correct Answer: 7. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "When a 16 bit number is divided by an 8 bit number, the dividend will be in",
    "o": [
      "AX",
      "BX",
      "CX",
      "DX"
    ],
    "a": 0,
    "e": "Correct Answer: AX. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "in Left-Shift-Operation the left most bit",
    "o": [
      "will drop",
      "will go into CF",
      "Will come to the right most",
      "will be always 1"
    ],
    "a": 1,
    "e": "Correct Answer: will go into CF. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 1,
    "q": "The iAPX888 architecture consists of _______ register.",
    "o": [
      "12",
      "14",
      "16",
      "18"
    ],
    "a": 2,
    "e": "Correct Answer: 16. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The execution of the instruction “mov word [ES: 0], 0x0741” will print “A” on the screen, color of the character will be",
    "o": [
      "Black",
      "White",
      "Red",
      "Blue"
    ],
    "a": 1,
    "e": "Correct Answer: White. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 5,
    "q": "Each screen location corresponds to a word, the lower byte of this word contains ____",
    "o": [
      "The character code",
      "The attribute byte",
      "The parameters",
      "The dimensions"
    ],
    "a": 0,
    "e": "Correct Answer: The character code. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which bit of the attributes byte represents the red component of background color ?",
    "o": [
      "3",
      "4",
      "5",
      "6"
    ],
    "a": 3,
    "e": "Correct Answer: 6. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "| 0 |--›| 1 | 1 | 0 | 1 | 0 | 0 | 0 | --›| C | is a example of ______",
    "o": [
      "Shl",
      "sar",
      "Shr",
      "Sal"
    ],
    "a": 2,
    "e": "Correct Answer: Shr. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 3,
    "q": "8088 is a 16bit processor with its accumulator and all registers of __________.",
    "o": [
      "32 bits",
      "6 bits",
      "16 bits",
      "64 bits"
    ],
    "a": 2,
    "e": "Correct Answer: 16 bits. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "ASCII stands for ____________. The screen is two dimensional space having:",
    "o": [
      "25 Rows and 25 Columns",
      "25 Rows and 80 Columns",
      "80 Rows and 80 Columns",
      "80 Rows and 25 Columns"
    ],
    "a": 3,
    "e": "Correct Answer: 80 Rows and 25 Columns. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The iAPX88 processor supports ___________ modes of memory access.",
    "o": [
      "5",
      "6",
      "7",
      "8"
    ],
    "a": 2,
    "e": "Correct Answer: 7. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "Stack is a ______ that behaves in a first in last out manner.",
    "o": [
      "Program",
      "data structure",
      "Heap",
      "None of the Given"
    ],
    "a": 1,
    "e": "Correct Answer: data structure. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "The routine that executes in response to an INT instruction is called",
    "o": [
      "ISR rep",
      "IRS",
      "ISP",
      "IRT"
    ],
    "a": 0,
    "e": "Correct Answer: ISR rep. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "“Far” jump is not position relative but is _______________",
    "o": [
      "memory dependent",
      "Absolute",
      "Temporary",
      "indirect"
    ],
    "a": 1,
    "e": "Correct Answer: Absolute. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Only ___________ instructions allow moving data from memory to memory.",
    "o": [
      "string rep",
      "word",
      "indirect",
      "stack"
    ],
    "a": 0,
    "e": "Correct Answer: string rep. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 4,
    "q": "In 8088 architecture, whenever an element is pushed on the stack",
    "o": [
      "SP is decremented by 1",
      "SP is decremented by 2",
      "SP is decremented by 3",
      "SP is decremented by 4"
    ],
    "a": 1,
    "e": "Correct Answer: SP is decremented by 2. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 4,
    "q": "When a very large number is divided by very small number so that the quotient is larger than the space provided, this is called",
    "o": [
      "Divide logical error",
      "Divide overflow error",
      "Divide syntax error",
      "An illegal instruction"
    ],
    "a": 1,
    "e": "Correct Answer: Divide overflow error. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 5,
    "q": "In a video memory, each screen location corresponds to",
    "o": [
      "One byte",
      "Two bytes",
      "Four bytes",
      "Eight bytes"
    ],
    "a": 1,
    "e": "Correct Answer: Two bytes. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 4,
    "q": "After the execution of “PUSH AX” statement",
    "o": [
      "AX register will reside on the stack",
      "A copy of AX will go on the stack",
      "The value of AX disappear after moving on stack",
      "Stack will send an acceptance message"
    ],
    "a": 1,
    "e": "Correct Answer: A copy of AX will go on the stack. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 4,
    "q": "physical address of the stack is obtained by",
    "o": [
      "SS:SP combination",
      "SS:SI combination",
      "SS:SP combination rep",
      "ES:BP combination"
    ],
    "a": 2,
    "e": "Correct Answer: SS:SP combination rep. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "assembly the CX register is used normally as a ______________register.",
    "o": [
      "source",
      "counter",
      "index",
      "pointer"
    ],
    "a": 1,
    "e": "Correct Answer: counter. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 1,
    "q": "The basic function of SCAS instruction is to",
    "o": [
      "Compare",
      "Scan",
      "Sort",
      "Move data"
    ],
    "a": 0,
    "e": "Correct Answer: Compare. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "_______ register holds the address of next instruction is to be executed",
    "o": [
      "Base pointer",
      "Code segment",
      "Source index",
      "Program counter"
    ],
    "a": 3,
    "e": "Correct Answer: Program counter. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "JC and JNC test the ____________ flag.",
    "o": [
      "carry",
      "parity",
      "zero",
      "sign"
    ],
    "a": 0,
    "e": "Correct Answer: carry. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In string manipulation whenever an instruction needs a memory source, which of the following will hold the pointer to it?",
    "o": [
      "ES: DI",
      "ES: BP",
      "DS:BP",
      "DS:SI"
    ],
    "a": 3,
    "e": "Correct Answer: DS:SI. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "After the execution of STOSB,the CX wil be……..",
    "o": [
      "Incremented by 1",
      "Incremented by 2",
      "Decremented by 1",
      "Decremented by 2"
    ],
    "a": 2,
    "e": "Correct Answer: Decremented by 1. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 4,
    "q": "When an item is pushed on the decrementing stack, the top of the stack is",
    "o": [
      "First decremented and then element copied on to the stack rep",
      "First incremented and then element copied on to the stack",
      "Decremented after the element copied on to the stack",
      "Incremented after the element copied on to the stack"
    ],
    "a": 0,
    "e": "Correct Answer: First decremented and then element copied on to the stack rep. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 4,
    "q": "After the execution of instruction “RET ”",
    "o": [
      "SP is incremented by 2",
      "SP is incremented by 2 rep",
      "SP is decremented by 2",
      "SP is incremented by 1"
    ],
    "a": 1,
    "e": "Correct Answer: SP is incremented by 2 rep. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 5,
    "q": "The second byte in the word designated for one screen location holds",
    "o": [
      "Character color on the screen",
      "The dimensions of the screen",
      "Character position on the screen",
      "Character color on the screen rep"
    ],
    "a": 3,
    "e": "Correct Answer: Character color on the screen rep. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Index registers are used to store __________",
    "o": [
      "Data",
      "Intermediate result",
      "Address",
      "Both data and addresses"
    ],
    "a": 2,
    "e": "Correct Answer: Address. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "The bits of the _____________ work independently and individually",
    "o": [
      "index register",
      "base register",
      "flags register",
      "accumulator"
    ],
    "a": 2,
    "e": "Correct Answer: flags register. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "When a 32 bit number is divided by a 16 bit number, the quotient is of",
    "o": [
      "32 bits",
      "16 bits",
      "8 bits",
      "4 bits"
    ],
    "a": 1,
    "e": "Correct Answer: 16 bits. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 1,
    "q": "Which mathematical operation is dominant during the execution of SCAS instruction",
    "o": [
      "Division",
      "Multiplication",
      "Addition",
      "Subtraction"
    ],
    "a": 3,
    "e": "Correct Answer: Subtraction. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 5,
    "q": "The execution of the instruction “mov word [ES : 160], 0x1230” will print a character “0” on the screen at",
    "o": [
      "Second column of first row",
      "First column of second row",
      "Second column of second row",
      "First column of third row"
    ],
    "a": 1,
    "e": "Correct Answer: First column of second row. — The Interrupt Vector Table (IVT) at 0000:0000 holds 256 4-byte far pointers (1 KB total). INT n pushes FLAGS, CS, IP and jumps to IVT[n]; IRET restores all three. INT 10h provides BIOS video services while INT 21h provides higher-level DOS logical services.",
    "verified": true
  },
  {
    "p": 1,
    "q": "If the direction of the processing of a string is from higher addresses towards lower addresses then",
    "o": [
      "ZF is cleared",
      "DF is cleared",
      "ZF is set",
      "DF is set"
    ],
    "a": 3,
    "e": "Correct Answer: DF is set. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "The instruction ADC has________ Operand(s)",
    "o": [
      "0",
      "1",
      "2",
      "3"
    ],
    "a": 3,
    "e": "Correct Answer: 3. — In CS401 Computer Architecture & Assembly Language, this follows the 8088/8086 hardware & NASM specification.",
    "verified": true
  },
  {
    "p": 4,
    "q": "All the addressing mechanisms in iAPX88 return a number called _____________ address.",
    "o": [
      "effective",
      "faulty",
      "indirect",
      "direct"
    ],
    "a": 0,
    "e": "Correct Answer: effective. — The 8088 stack (SS:SP) is LIFO and grows downward toward lower addresses: PUSH decrements SP by 2 then writes; POP reads then increments SP by 2. CALL pushes IP (and CS for far calls); RET pops IP (RET n also cleans n parameter bytes).",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which bit of the attributes byte represents the blue component of foreground color",
    "o": [
      "3",
      "2",
      "1",
      "0"
    ],
    "a": 3,
    "e": "Correct Answer: 0. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 3,
    "q": "Which bit of the attributes byte represents the blue component of background color ?",
    "o": [
      "3",
      "4",
      "5",
      "6"
    ],
    "a": 1,
    "e": "Correct Answer: 4. — In VGA text mode (0xB800), each character cell takes 2 bytes (even = ASCII, odd = attribute) at offset (row*80+col)*2. In graphics mode each memory location maps to a dot (pixel), and VESA VBE 2.0 standardizes high-resolution modes.",
    "verified": true
  },
  {
    "p": 4,
    "q": "Regarding assembler, which statement is true:",
    "o": [
      "Assembler converts mnemonics to the corresponding OPCODE",
      "Assembler converts OPCODE to the corresponding mnemonics",
      "Assembler executes the assembly code all at once",
      "Assembler executes the assembly code step by step"
    ],
    "a": 0,
    "e": "Correct Answer: Assembler converts mnemonics to the corresponding OPCODE. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 4,
    "q": "The maximum parameters a subroutine can receive (with the help of registers) are",
    "o": [
      "6",
      "7",
      "8",
      "9"
    ],
    "a": 1,
    "e": "Correct Answer: 7. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  },
  {
    "p": 3,
    "q": "In assembly the CX register is used normally as a ______________register.",
    "o": [
      "source",
      "counter rep",
      "index",
      "pointer"
    ],
    "a": 1,
    "e": "Correct Answer: counter rep. — Physical Address = (Segment * 16) + Offset (20-bit, 1 MB space). Only BX, BP, SI, DI can appear inside [] for indirect addressing, and x86 stores multi-byte values in Little-Endian order (LSB at lowest address).",
    "verified": true
  },
  {
    "p": 3,
    "q": "in Left-Shift-Operation the left most bit _______",
    "o": [
      "will drop",
      "will go into CF",
      "Will come to the right most",
      "will be always 1"
    ],
    "a": 1,
    "e": "Correct Answer: will go into CF. — Left shift (SHL/SAL) multiplies by 2 per bit; logical right shift (SHR) inserts 0 at MSB for unsigned division, whereas arithmetic right shift (SAR) preserves the sign bit for signed numbers. RCL/RCR rotate through the Carry Flag (CF).",
    "verified": true
  },
  {
    "p": 4,
    "q": "_________ is one of the reasons due to which string instructions are used in 8088",
    "o": [
      "Efficiency and accuracy",
      "Reduction in code size and accuracy",
      "Reduction in code size and speed",
      "Reduction in code size and efficiency"
    ],
    "a": 2,
    "e": "Correct Answer: Reduction in code size and speed. — CMP subtracts internally to update FLAGS without altering operands. Unsigned jumps use Above/Below (JA/JB); signed jumps use Greater/Less (JG/JL). Control flags DF/IF/TF govern string direction, interrupts, and single-step trapping.",
    "verified": true
  }
];
window.CS401_SUBJS = [
  {
    "p": 0,
    "q": "When two devices in the system want to use the same IRQ line then what will happen?",
    "a": "An IRQ Conflict (verified from CS401 Assembly Language handouts).",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which flags are NOT used for mathematical operations ?",
    "a": "Direction, Interrupt and Trap flag. (verified from CS401 Assembly Language handouts).",
    "verified": true
  },
  {
    "p": 0,
    "q": "In programmable interrupt controller, which of the following ports is referred as a control port?",
    "a": "20 (verified from CS401 Assembly Language handouts).",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following interrupt is of highest priority interrupt?",
    "a": "Select correct option: Key board interrupt Timer interrupt INT 2 INT 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "Write down instructions for data movement and arithmetic operations in Motorola 68K Processor?",
    "a": "5 Marks Answer:- Data Movement EXG D0, D2 MOVE.B (A1), (A2) MOVEA (2222).L, A4",
    "verified": true
  },
  {
    "p": 0,
    "q": "How to create or Truncate File using INT 21 Service?",
    "a": "INT 21 - CREATE OR TRUNCATE FILE AH = 3Ch CX = file attributes DS:DX -> ASCIZ filename Return:",
    "verified": true
  },
  {
    "p": 0,
    "q": "types of User descriptor?",
    "a": "The S bit tells that this is a system descriptor",
    "verified": true
  },
  {
    "p": 0,
    "q": "system descriptor?",
    "a": "The S bit tells that this is a system descriptor",
    "verified": true
  },
  {
    "p": 0,
    "q": "What is speed of multitasking?",
    "a": "When new threads are added, there is an obvious slowdown in the speed of multitasking. To improve that, We can change the timer interrupt frequency. The following can be used to set to an approximately 1ms interval.",
    "verified": true
  },
  {
    "p": 0,
    "q": "What is the function of ES and DS in video mode?",
    "a": "Both DS and ES can be used to access the video memory. However we commonly keep DS for accessing our data, and load ES with the segment of video memory.",
    "verified": true
  },
  {
    "p": 0,
    "q": "SCAS instruction? How it checks null string?",
    "a": "SCAS compares a source byte or word in register AL or AX with the destination string element addressed by ES:DI and updates the flag. We use SCASB with REPNE and a zero in AL to find a zero byte in the string. In CX we load the maximum possible size, which are 64K bytes.",
    "verified": true
  },
  {
    "p": 0,
    "q": "What do you mean by calling conventions?",
    "a": "To interface an assembly routine with a high level language program means to be able to call functions back and forth. And to be able to do so requires knowledge of certain behavior of the HLL when calling functions. This behavior of calling functions is called the calling conventions of the language. Two prevalent calling conventions are the C calling convention and the Pascal calling convention.",
    "verified": true
  },
  {
    "p": 0,
    "q": "Write an assembly language program for drawing a line in graphic mode of video service?",
    "a": "; draw line in graphics mode [org 0x0100] mov ax, 0x000D ; set 320x200 graphics mode int 0x10 ; bios video services",
    "verified": true
  },
  {
    "p": 0,
    "q": "What is CALL instruction work?",
    "a": "CALL takes a label as argument and execution starts from that label, until the RET instruction is encountered and it takes execution back to the instruction following the CALL. The RET works regardless of the CALL and the CALL works regardless of the RET.",
    "verified": true
  },
  {
    "p": 0,
    "q": "INT 14 - SERIAL - READ CHARACTER 8 bit register return result in?",
    "a": "Return: AH = line status AL = received character if AH bit 7 clear",
    "verified": true
  },
  {
    "p": 0,
    "q": "What dose descriptor 1st 16 bit tell?",
    "a": "Question No: 31 List down any three common video services for INT 10 used in text mode. Answer:- rep",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which instruction makes trap flag zero? If there is not any then how we make it zero?",
    "a": "(5 marks) Answer:- There is no instruction to set or clear the trap flag like there are instructions for the interrupt and direction flags. We use two special instructions PUSHF and POPF to push and pop the flag from the stack. We use PUSHF to place flags on the stack, change TF in this image on the stack and then reload into the flags register with POPF.",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following interrupt is used for Arithmetic overflow?",
    "a": "a. INT 1 b. INT 2 c. INT 3 d. INT 4",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following pins of the parallel port connector are grounded?",
    "a": "a. 10-18 b. 18-25 c. 25-32 d. 32-39",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is connected to serial port COM 2?",
    "a": "a. IRQ 0 b. IRQ 1 c. IRQ 2 d. IRQ 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is used by the parallel port?",
    "a": "a. IRQ 4 b. IRQ 5 c. IRQ 6 d. IRQ 7",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is the destination register in IN instruction?",
    "a": "a. AL or AX b. BL or BX c. CL or CX d. DL or DX",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following are required for thread entry?",
    "a": "a. CS and DS b. CS and IP c. IP and general purpose registers d. SS and SP",
    "verified": true
  },
  {
    "p": 0,
    "q": "The time interval between two timer tick is?",
    "a": "a. 40 ms b. 45 ms c. 50 ms d. 55 ms",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following flag can be used for mathematical operations?",
    "a": "a. Direction Flag b. Carry Flag c. Trap Flag d. Interrupt Flag",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following arranges jobs in a sequence in order to be executed?",
    "a": "a. Process control block b. Arranger c. Control unit d. Scheduler",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following flags cannot be cleared using an assembly instruction?",
    "a": "a. Trap flag b. Interrupt flag c. Direction flag d. Carry flag",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is the highest priority interrupt?",
    "a": "a. INT3 b. INT2 c. INT1 d. INT0",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following interrupts is used for maintaining the system time?",
    "a": "a. INT 0 b. INT 1 c. INT 8 d. INT 10",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is used for exporting parallel port services?",
    "a": "a. INT 17 b. INT 16 c. INT 15 d. INT 8",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following instruction selects memory address space?",
    "a": "a. MOV b. DEC c. IN d. ADD",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following interrupts is non maskable interrupt?",
    "a": "a. INT 0 b. INT 1 c. INT 2 d. INT 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "PIC after an interrupt is ended?",
    "a": "a. 0x16 b. 0x20 c. 0x60 d. 0x378",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following instruction is used for reading a char from keyboard?",
    "a": "a. out al, 0x60 b. in al, 0x60 c. out dx, al d. out dx, 0x378",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is the most commonly used port with printer?",
    "a": "a. Serial Port b. USB port c. Parallel Port d. DVI Port",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is used for exporting keyboard services?",
    "a": "a. INT 16 b. INT 11 c. INT 12 d. INT 8",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following interrupts is of highest priority interrupt?",
    "a": "a. Key Board Interrupt b. Timer Interrupt c. INT 2 d. INT 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is a cascading interrupt?",
    "a": "a. IRQ 0 b. IRQ 1 c. IRQ 2 d. IRQ 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "The output of programmable timer interval is connected to which line of the PIC?",
    "a": "a. IRQ 0 b. IRQ 1 c. IRQ 2 d. IRQ 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is used for Floppy disk drive?",
    "a": "a. IRQ 4 b. IRQ 5 c. IRQ 6 d. IRQ 7",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is used for sound card or network card?",
    "a": "a. IRQ 4 b. IRQ 5 c. IRQ 6 d. IRQ 7",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following IRQs is derived by a timer device?",
    "a": "a. IRQ 0 b. IRQ 1 c. IRQ 2 d. IRQ 3",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following is the source register in OUT instruction?",
    "a": "a. AL or AX b. BL or BX c. CL or CX d. DL or DX",
    "verified": true
  },
  {
    "p": 0,
    "q": "Why memory to memory move is not allow in 8088 processor architecture?",
    "a": "42.following are three INT 13 Disk of Bios write services number against each service? 1 .get drive perameter .read disk sector .write disk sector",
    "verified": true
  },
  {
    "p": 0,
    "q": "Difference between the order of parameter passing in pascal and C?",
    "a": "44.In multitasking environment,which process is used to store and restore states of process",
    "verified": true
  },
  {
    "p": 0,
    "q": "How to write disk sector using INT 13 service?",
    "a": "INT 13 - DISK - WRITE DISK SECTOR(S) AH = 03h AL = number of sectors to write (must be nonzero) CH = low eight bits of cylinder number CL = sector number 1-63 (bits 0-5)",
    "verified": true
  },
  {
    "p": 0,
    "q": "How to load program using INT21 service?",
    "a": "INT 21 - LOAD AND/OR EXECUTE PROGRAM AH = 4Bh AL = type of load (0 = load and execute) DS:DX -> ASCIZ program name (must include extension) ES:BX -> parameter block",
    "verified": true
  },
  {
    "p": 0,
    "q": "Define extended ADD with carry?",
    "a": "5 marks Answer:- The instruction is ADC or “add with carry.” Normal addition has two operands and the second operand is added to the firstoperand. However ADC has three operands. The third implied operand is the carry flag. The ADC instruction is specifically placed for extending the capability of ADD. Numbers of any size can be added using a proper combination of ADD and ADC. ADC first adds the carry flag to AX and then adds",
    "verified": true
  },
  {
    "p": 0,
    "q": "What are the ranges of addressable memory in protected mode?",
    "a": "Question No.96 Define Device drivers. Why device drivers are used when BIOS already have all available codes. write its need Answer:-",
    "verified": true
  },
  {
    "p": 0,
    "q": "What is the difference between little endian and big endian formats?",
    "a": "Which format is used by the Intel 8088 microprocessor?",
    "verified": true
  },
  {
    "p": 0,
    "q": "hardware interrupt: real time interrupt. .. ??",
    "a": "Example of real interrupt: close valve of boiler Syntax of INT: single byte argument from 0 -255. unpredictable : not predictable aysnchronous: not related to",
    "verified": true
  },
  {
    "p": 0,
    "q": "How interrupt is generated..??",
    "a": "Ans: 1 1 Search \" CS401 Short Lecture Series By Faisal Kaleem \" on Youtube. Thanks a Lot",
    "verified": true
  },
  {
    "p": 0,
    "q": "what is the use of time interrupt frequency.??",
    "a": "when new threads are registered, there is obvious slowdown in speed of multitasking. To improve this, change the time interrupt frequency. separate multitasking kernal",
    "verified": true
  },
  {
    "p": 0,
    "q": "How can we register a new thread??",
    "a": "Ans: 1) by hooking a software interrupt. 2) With multitasking kernel using its exported services.",
    "verified": true
  },
  {
    "p": 0,
    "q": "what BIOS and DOS do..??",
    "a": "1. 2. 3. 4. 32 sector reserved for root directory contains 512",
    "verified": true
  },
  {
    "p": 0,
    "q": "what are important partition types?",
    "a": "Mention partition table entry format..?? Extended partition type: recursion: the repeated application of a recursive procedure or definition. specified area is treated as complete hard disk,",
    "verified": true
  },
  {
    "p": 0,
    "q": "what are port parameters in AL?",
    "a": "Ans: baud rate, parity scheme, no.of stop bits, no. of data bits what is difference between parallel and serial ports.?? 3 wire connections are sufficient for full duplex serial communication. 2.",
    "verified": true
  },
  {
    "p": 0,
    "q": "what is difference between parallel and serial ports.??",
    "a": "3 wire connections are sufficient for full duplex serial communication. 2. 3. 4.",
    "verified": true
  },
  {
    "p": 0,
    "q": "How to switch in 32 bit mode..??",
    "a": "Ans: just turn on the least significant bit of new register ( Control register 0) 32 register: 4 GB memory working of segment register: selector: select descriptor",
    "verified": true
  },
  {
    "p": 0,
    "q": "Define Null descriptor?",
    "a": "Ans: first entry of GDT must always be zero. (memory address) 32 bit base: limit is stored in 20 bits G bit defines limit is in terms",
    "verified": true
  },
  {
    "p": 0,
    "q": "how interrupt is handled in protected mode..??",
    "a": "interrupt handling in protected mode: IDT: interrupt descriptor table IDTR: 48 bit register, special instruction LGDT S bit: system descriptor",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following jumps makes intra segment control possible?",
    "a": " Short  Far  Long  Near",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which of the following used data segment by default?",
    "a": " Base pointer  Base register  Stack pointer  Instruction pointer",
    "verified": true
  },
  {
    "p": 0,
    "q": "In which of the following addressing both registers are not constant?",
    "a": " Index +offset  Base+ Index  Base +offset  Base+ offset+ index Question No:105",
    "verified": true
  },
  {
    "p": 0,
    "q": "How many are the functions of a register?",
    "a": " 3  2  1  4 Question No:111",
    "verified": true
  },
  {
    "p": 0,
    "q": "transfers a word from the source operand to the top of stack?",
    "a": "Or function decrements SP (the stack pointer) by two and then transfers a word from the source operand to the top of stack now pointed to by SP. Push",
    "verified": true
  },
  {
    "p": 0,
    "q": "When the control is transferred to a subroutine?",
    "a": "After the arguments are pushed on the stack",
    "verified": true
  },
  {
    "p": 0,
    "q": "What the following piece of code does?",
    "a": "Shl word [multiplicand], 1 Rcl word [multiplicand+2], 1 Extended Shift left",
    "verified": true
  },
  {
    "p": 0,
    "q": "What does the PUSH operation do?",
    "a": "its copies the operand on the stack",
    "verified": true
  },
  {
    "p": 0,
    "q": "Which would be the output of MOV AX, BL?",
    "a": "Assembler will declare that this is an illegal instruction",
    "verified": true
  },
  {
    "p": 0,
    "q": "What makes CMP different from SUB?",
    "a": "SUB is a destructive subtraction while CMP is a non- destructive subtraction. Both affect the flags.",
    "verified": true
  },
  {
    "p": 0,
    "q": "What is the content of stack pointer?",
    "a": "Address of the top element of the stack",
    "verified": true
  },
  {
    "p": 0,
    "q": "What makes db different from dw?",
    "a": "dw occupies 16 bits and db occupies 8 bits",
    "verified": true
  }
];
