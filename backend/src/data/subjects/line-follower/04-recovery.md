## Overview

Add intelligence to the line follower through a state machine that handles line loss and gaps. Real tracks have imperfections—tape ends, gaps, crossroads. A smart robot remembers its last known position and searches intelligently rather than stopping or driving off randomly. This module transforms a basic follower into a robust, competition-ready racer.

---

## Hardware Requirements

No new hardware required! This is a software/logic upgrade.

---

## Requirements

Add intelligence to the line follower through a state machine that handles line loss and gaps, enabling the robot to remember its last known position and search intelligently for competition-ready performance.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Module 3 (PWM)
- **← Module 3** provides the proportional control you're adding intelligence to
- Import proportional control functions
- Use `getError()` for direction tracking
- Maintain smooth control in FOLLOWING state

### For Module 5 (3D Design)
- **→ Module 5** needs your final robot specifications for enclosure design
- Document any additional mounting requirements for sensors

### For Module 6 (Content)
- **→ Module 6** needs your state transitions and recovery demos for showcase
- State transitions are visually interesting
- Gap recovery makes great demo footage
- State diagram is essential documentation

---

## Room for Creativity

Design innovative state machines and search algorithms, experiment with different recovery patterns and spiral searches, create custom gap-handling strategies and direction memory systems, or develop unique ways to handle track imperfections and edge cases.
