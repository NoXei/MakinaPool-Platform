## Overview

Transform your RFID reader into a functional access control system by adding user database management and visual/audio feedback. The Bouncer decides who gets in and who stays out, logging every attempt. This module teaches database design, conditional logic, and user feedback systems—the core of any security system.

The access control flow works as follows: When a **card is scanned**, the system **reads the card UID**, then **queries the database** ("Is this UID in the authorized list?"). Based on the result, it either shows **AUTHORIZED** (green LED on, welcome beep, access logged) or **UNAUTHORIZED** (red LED on, denied beep, attempt logged). After processing, the system returns to **waiting for the next card scan**.

---

## Hardware Requirements

### Additional Components

In addition to the Module 1 hardware, you'll need a **Green LED** (5mm, any shade) to indicate access granted, a **Red LED** (5mm, any shade) to indicate access denied, **two 220Ω Resistors** for current limiting the LEDs, an **Active Buzzer** (KY-012 or similar) for audio feedback, and **6+ jumper wires** (M-F for Pi GPIO) for connections.

### Wiring Diagram

Connect the feedback components to the Raspberry Pi as follows: **GPIO17 (Pin 11)** connects through a 220Ω resistor to the Green LED anode (longer leg), with cathode to GND. **GPIO27 (Pin 13)** connects through a 220Ω resistor to the Red LED anode, with cathode to GND. **GPIO22 (Pin 15)** connects to the Buzzer positive (long leg), with negative to GND. Use **GND (Pin 6)** as common ground for all components. The RC522 wiring from Module 1 remains unchanged.

**LED Wiring Pattern**: GPIO Pin → 220Ω Resistor → LED Anode (+, longer leg) → LED Cathode (-) → GND

### GPIO Pin Assignment

The complete GPIO assignments for the Bouncer module are: **Green LED** on GPIO 17 (Physical Pin 11) for access granted indication. **Red LED** on GPIO 27 (Physical Pin 13) for access denied indication. **Buzzer** on GPIO 22 (Physical Pin 15) for audio feedback. From Module 1: **RC522 SDA** on GPIO 8 (Physical Pin 24) and **RC522 RST** on GPIO 25 (Physical Pin 22).

---

## Database Design

### User Record Structure

### Database Options

**JSON File** is simple with no setup, but not scalable — best for small systems under 50 users. **SQLite** provides SQL queries and reliability but needs a library — ideal for medium systems. **PostgreSQL** is full-featured and supports remote access but has complex setup — best for large deployments.

---

## Requirements

Transform your RFID reader into a functional access control system by adding user database management and visual/audio feedback, deciding who gets in and who stays out with proper logging of every access attempt.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Module 1
- **← Module 1** provides the RFID reading functionality you're building upon
- Import RFID reading functionality
- Use consistent UID format
- Handle GPIO conflicts

### For Module 3 (Cloud Logger)
- **→ Module 3** needs your access logs for cloud synchronization
- Your database must:
- Export log entries in standard format
- Include all required fields for cloud sync
- Be readable by external scripts

### For Module 4 (Wake-on-Sound)
- **→ Module 4** needs your access events for wake-up triggers
- Provide access event notifications

### For Module 5 (3D Design)
- **→ Module 5** needs your LED/buzzer positioning for enclosure design
- Document component placement requirements

### For Module 6 (Content)
- **→ Module 6** needs your access control demos for showcase videos
- Film successful and denied access sequences

---

## Room for Creativity

Design innovative user database structures and access control logic, experiment with different feedback mechanisms and audio-visual indicators, create custom logging systems and user management interfaces, or develop unique ways to handle access scenarios and security policies.
