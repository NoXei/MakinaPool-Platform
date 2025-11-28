## Overview

You are adding **intelligent triggering** to the surveillance system. Instead of recording constantly and filling up storage, your job is to make the camera react — record video only when something is moving. This dramatically reduces storage needs and makes footage review 10x faster.

This is where the system becomes "smart" at the hardware level. You'll integrate a PIR motion sensor, implement efficient storage management, and create a system that can run for weeks without human intervention.

---

## Requirements

Integrate a PIR motion sensor with the camera system to enable motion-triggered video recording, implement automatic storage management, and create efficient surveillance that reduces storage needs while maintaining reliable detection.

> **💡 Tip**: The HC-SR501 has adjustable sensitivity and delay knobs. Tune these for your environment — too sensitive causes constant triggering.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

You're adding intelligence to Module 1's foundation:

- **← Module 1** provides the camera capture system you're extending
- **→ Module 3** needs to know when motion events occur (event log)
- **→ Module 4** will analyze your recorded clips for object detection
- **→ Module 5** needs PIR sensor dimensions for housing design

**Critical Handoffs**:
- Maintain Module 1's time-lapse capability (don't break it)
- Create a motion event log that Module 3 can read
- Ensure video files are compatible with Module 4's AI processing

---

## Room for Creativity

Explore creative sensor combinations for enhanced detection, implement advanced motion detection algorithms with different sensitivity zones, add multiple recording modes (short clips vs full sequences), or develop intelligent storage optimization with priority-based retention policies.
