## Overview

Transform the "wobbly walk" into smooth, fast racing by implementing proportional speed control. Instead of on/off motor commands, you'll use PWM (Pulse Width Modulation) to vary motor speeds based on how far the robot has drifted from the line. This creates smooth curves and faster straights—the key to winning races.

---

## Hardware Requirements

No new hardware required! This module is primarily a software upgrade.

### Optional: 3-Sensor Array

Optional: 3-Sensor Array information should be documented here based on your specific implementation and requirements.

---

## Requirements

Transform the 'wobbly walk' into smooth, fast racing by implementing proportional speed control using PWM to vary motor speeds based on line position, creating smooth curves and faster straights for competitive performance.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Module 2 (Bang-Bang)
- **← Module 2** provides the motor control foundation you're enhancing
- Reuse motor control functions
- Import calibration values from Module 1
- Keep bang-bang code for comparison

### For Module 4 (Recovery)
- **→ Module 4** needs your `getError()` function for state machine integration
- Provide `getError()` function for state machine
- Expose speed control for recovery maneuvers
- Allow mode switching between algorithms

### For Module 5 (3D Design)
- **→ Module 5** needs your final robot specifications and performance requirements
- Document optimal speed ranges and turning capabilities

### For Module 6 (Content)
- **→ Module 6** needs your racing videos and performance metrics
- Provide comparison videos between bang-bang and PWM control

---

## Room for Creativity

Develop innovative proportional control algorithms and tuning strategies, experiment with variable speed profiles and acceleration curves, create custom sensor fusion techniques for better line detection, or explore advanced control methods like PID for optimal racing performance.
