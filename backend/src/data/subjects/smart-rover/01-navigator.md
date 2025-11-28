## Overview

Build the foundational autonomous movement system for the Smart Rover. This module creates the core robotics platform: a mobile chassis with DC motors controlled by an H-bridge driver, and ultrasonic sensing for obstacle detection. You are laying the groundwork that all other modules will build upon.

---

## Hardware Requirements

### Wiring Diagram

Wiring Diagram information should be documented here based on your specific implementation and requirements.

---

## Requirements

Build the foundational autonomous movement system for the Smart Rover, including a mobile chassis with DC motors controlled by an H-bridge driver, and ultrasonic sensing for obstacle detection, creating the core robotics platform that other modules will build upon.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### For Module 2 (Connector)
- **→ Module 2** needs your motor functions for wireless control integration
- Design motor functions to be easily callable by wireless commands

### For Module 3 (Dashboard)
- **→ Module 3** needs your sensor readings for real-time display
- Ensure `measureDistance()` returns accurate, consistent values
- Provide battery voltage reading if possible
- Include speed/state information in telemetry

### For Module 4 (Vision AI)
- **→ Module 4** needs your movement functions for autonomous navigation
- Expose basic movement commands (forward, turn, stop)
- Document sensor field of view for AI planning

### For Module 5 (3D Design)
- **→ Module 5** needs your component dimensions and mounting requirements
- Document all component dimensions and mounting hole positions
- Specify cable routing requirements
- Note sensor viewing angle requirements (15° cone for HC-SR04)

---

## Room for Creativity

Experiment with different navigation algorithms and obstacle avoidance strategies, design custom chassis layouts and wheel configurations, create innovative sensor mounting solutions, or develop unique movement patterns and autonomous behaviors for the rover.
