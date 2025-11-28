## Overview

Transform the calibrated sensors into a working line-following robot using the simplest possible control algorithm: bang-bang (on/off) control. This creates the famous "wobbly walk" where the robot oscillates back and forth while following the line. While not elegant, this approach proves the concept works and provides the foundation for more sophisticated control.

---

## Hardware Requirements

### Wiring Diagram

### Robot Assembly Layout

Robot Assembly Layout information should be documented here based on your specific implementation and requirements.

---

## Requirements

Transform the calibrated sensors into a working line-following robot using bang-bang (on/off) control, creating the oscillating 'wobbly walk' that proves the concept works and provides the foundation for more sophisticated control.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Module 1 (Calibration)
- **← Module 1** provides calibrated sensor functions you're building upon
- Import `isLineLeft()` and `isLineRight()` functions
- Use calibrated threshold values
- Ensure sensors still calibrated after robot assembly

### For Module 3 (PWM Speed)
- **→ Module 3** needs your motor control functions for speed control
- Expose motor control functions
- Document motor behavior (direction, speed mapping)
- Ensure PWM pins correctly identified

### For Module 4 (Recovery)
- **→ Module 4** needs your basic state information for recovery logic
- Basic state information (following, stopped)
- Motor control functions with speed parameter
- Sensor functions for state machine

### For Module 5 (3D Design)
- **→ Module 5** needs your robot dimensions and component layout
- Document wheelbase and sensor positioning

---

## Room for Creativity

Design unique robot chassis layouts and wheel configurations, experiment with different bang-bang control variations and motor response patterns, create innovative sensor positioning and mounting solutions, or develop creative ways to optimize the wobbly walk for different track types.
