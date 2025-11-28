## Overview

Implement intelligent power management using a sound sensor to wake your access control system on demand. Instead of running the RFID reader continuously (wasting power), the system sleeps until it detects a knock or specific sound pattern, then activates for card scanning. This module teaches sensor fusion, power optimization, and interrupt-driven design—crucial skills for battery-powered or energy-efficient IoT devices.

---

## Hardware Requirements

### Additional Components

In addition to the previous modules' hardware, you'll need a **Sound Sensor (KY-037)** as the wake trigger (has both digital and analog output), optionally a **Blue Status LED** for system state indication (visual feedback), and a **220Ω Resistor** for LED current limiting if adding the status LED.

### KY-037 Sound Sensor Module

The KY-037 module features an electret microphone capsule and a potentiometer for sensitivity adjustment (turn to adjust threshold). The module has 4 pins: **AO** (Analog Output, 0-1023 value proportional to sound level, useful for pattern detection), **GND** (Ground), **+** (VCC, 5V power), and **DO** (Digital Output). The digital output behavior is: HIGH when quiet (default), LOW when sound threshold is exceeded. The threshold is set by the potentiometer.

### Wiring Diagram

Connect the KY-037 sound sensor to the Raspberry Pi: **5V (Pin 2)** to **+ (VCC)**, **GND (Pin 6)** to **G (GND)**, and **GPIO18 (Pin 12)** to **DO (Digital Out)**. The AO (Analog Out) is not used since it requires an ADC converter.

For the optional Status LED: Connect **GPIO24 (Pin 18)** through a 220Ω resistor to the blue LED anode, with cathode to GND.

> **Note**: If you want analog sound levels, you need an ADC (MCP3008) since Raspberry Pi doesn't have built-in analog input.

Previous wiring from Modules 1-3 remains unchanged.

### Complete GPIO Pin Summary

The complete system uses these GPIO assignments: **RC522 SDA** on GPIO 8 (Pin 24) for RFID chip select, **RC522 RST** on GPIO 25 (Pin 22) for RFID reset, **Green LED** on GPIO 17 (Pin 11) for access granted, **Red LED** on GPIO 27 (Pin 13) for access denied, **Buzzer** on GPIO 22 (Pin 15) for audio feedback, **Sound Sensor** on GPIO 18 (Pin 12) as wake trigger, and **Status LED** on GPIO 24 (Pin 18) for system state indication.

---

## Requirements

Implement intelligent power management using a sound sensor to wake your access control system on demand, activating RFID scanning only when sound is detected for energy-efficient operation.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Modules 1-3
- **← Modules 1-3** provide the RFID, database, and cloud functions you're integrating
- Import RFID reading and database functions
- Maintain cloud logging during wake periods
- Log wake events to cloud

### For Module 5 (3D Design)
- **→ Module 5** needs your sensor positioning for optimal enclosure design
- The enclosure must:
- Position sound sensor optimally
- Allow sound to reach microphone
- Include status LED window

### For Module 6 (Content)
- **→ Module 6** needs your power-saving demos for showcase videos
- Demonstrate wake-on-sound functionality and power savings

---

## Room for Creativity

Design innovative power management strategies and wake patterns, experiment with different sound detection algorithms and sensitivity settings, create custom sleep/wake state machines and energy-saving modes, or develop unique ways to optimize system responsiveness and power consumption.
