## Overview

Set up the foundational RFID hardware that will serve as the identity verification layer for your access control system. This module establishes the physical interface between RFID cards and your Raspberry Pi, teaching you SPI communication protocols and RFID technology fundamentals. Every subsequent module depends on reliable card reading established here.

The RFID system works in three stages: An **RFID Card** (containing a unique 4-byte UID) communicates via 13.56 MHz RF field with the **RC522 Reader** (which converts RF signals to digital data via its antenna), which then sends data over **SPI to the Raspberry Pi** (where a Python script reads the UID via GPIO pins).

---

## Hardware Requirements

### Components List

You'll need a **Raspberry Pi 3/4** (any model with GPIO) as the main controller, an **RC522 RFID Module** (which includes the antenna) as the card reader, at least **3 RFID Cards (MIFARE)** at 13.56 MHz for user credentials, **2+ RFID Keyfobs** (same frequency) as additional credentials, **7 jumper wires (F-F)** for connections, and optionally a **Breadboard** for prototyping.

### RC522 Module Pinout

The RC522 RFID module features an RFID antenna (coil pattern) and the RC522 chip (IC) on the board. The 8-pin header provides: **SDA** (SPI Chip Select), **SCK** (SPI Clock), **MOSI** (SPI Master Out, Slave In), **MISO** (SPI Master In, Slave Out), **IRQ** (Interrupt, not used), **GND** (Ground), **RST** (Reset), and **3.3V** (Power Supply). The I2C address is `0x68` when AD0 is LOW (default) or `0x69` when AD0 is HIGH.

### Wiring Diagram

Connect the RC522 to the Raspberry Pi as follows: **3.3V (Pin 1)** to **3.3V**, **GND (Pin 6)** to **GND**, **GPIO8/CE0 (Pin 24)** to **SDA (CS)**, **GPIO11/SCLK (Pin 23)** to **SCK**, **GPIO10/MOSI (Pin 19)** to **MOSI**, **GPIO9/MISO (Pin 21)** to **MISO**, and **GPIO25 (Pin 22)** to **RST**.

> ⚠️ **IMPORTANT**: Use 3.3V ONLY! 5V will damage the RC522!

### Pin Reference

The complete pin mapping is: **3.3V** on RC522 connects to **Pin 1 (3.3V)** for power. **RST** connects to **Pin 22 (GPIO 25)** for reset. **GND** connects to **Pin 6** for ground. **IRQ** is not connected (optional interrupt). **MISO** connects to **Pin 21 (GPIO 9)** for SPI data out. **MOSI** connects to **Pin 19 (GPIO 10)** for SPI data in. **SCK** connects to **Pin 23 (GPIO 11)** for SPI clock. **SDA** connects to **Pin 24 (GPIO 8/CE0)** for chip select.

---

## Requirements

Set up the foundational RFID hardware that will serve as the identity verification layer for your access control system, establishing the physical interface between RFID cards and your Raspberry Pi and ensuring reliable card reading for subsequent modules.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### For Module 2 (The Bouncer)
- **→ Module 2** needs your RFID reading functionality for access control
- Your RFID reader must:
- Return UIDs in consistent format (recommend hex string)
- Handle multiple rapid scans gracefully
- Clean up GPIO on exit
- Export UID registry for database seeding

### For Module 3 (Cloud Logger)
- **→ Module 3** needs your UID data for cloud logging
- Provide consistent UID format for database storage

### For Module 4 (Wake-on-Sound)
- **→ Module 4** needs your card detection for wake-up triggers
- Ensure reliable card reading for power management

### For Module 5 (3D Design)
- **→ Module 5** needs your RFID reader dimensions for enclosure design
- Document antenna positioning requirements

### For Module 6 (Content)
- **→ Module 6** needs your RFID demos for showcase videos
- Film successful card reading sequences

---

## Room for Creativity

Experiment with different RFID card types and form factors, develop innovative card management and registration systems, create custom reader enclosures and mounting solutions, or explore unique ways to handle multiple cards and user identification scenarios.
