## Overview

You are the **hardware foundation** of this project. Everything your team builds depends on the solid groundwork you create here. Your job is to build a reliable proximity-activated light switch — no internet, no cloud, just clean hardware and code that works every time.

This is the "bare metal" module. You'll wire up sensors, control a relay, and make a light respond to human presence. When you're done, someone walking into a room should trigger the light automatically.

---

## Requirements

Build a reliable proximity-activated light switch using an ESP32, ultrasonic or PIR sensor, and relay. The system should detect human presence within a defined threshold and control a light automatically, with proper debouncing and cooldown periods to avoid flickering.

> **💡 Tip**: You may use PIR instead of ultrasonic, or combine both for better accuracy. Discuss with your team which approach fits the project best.

---

## Deliverables

You must provide a working circuit with documented wiring, complete source code with clear comments, a circuit schematic showing all connections, a demonstration video showing the light responding to presence, and integration documentation explaining pin mappings and functions for other modules to build upon.

---

## Integration Notes

Your module is the **foundation** that other modules build upon:

- **→ Module 2** needs your ESP32 code structure to add Wi-Fi functionality
- **→ Module 3** needs reliable ON/OFF events to log to the cloud
- **→ Module 4** needs predictable trigger data for ML training
- **→ Module 5** needs your component dimensions for enclosure design

**Critical**: Keep your code modular! Separate sensor reading, relay control, and main logic into functions that Module 2 can extend.

---

## Room for Creativity

Consider creative sensor placements for optimal detection, add manual override buttons for testing, status LEDs for visual feedback, or combine ultrasonic and PIR sensors for enhanced accuracy. Think about safety considerations when working with AC power and explore different threshold distances for various environments.
