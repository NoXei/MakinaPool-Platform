# Module 2: The Connector (Wireless Control)

## Overview
Add wireless connectivity to enable remote control of the rover via smartphone or web interface.

## Hardware Requirements
- ESP32 (replace Arduino or add as companion)
- Bluetooth or Wi-Fi module
- All components from Module 1

## Your Responsibilities
- Integrate ESP32 with existing motor control system
- Create JSON communication protocol for commands: `{"action": "forward", "speed": 200}`
- Build mobile app or web interface for control
- Implement commands: forward, backward, left, right, stop
- Add speed control functionality

## Deliverables
- Communication protocol documentation
- Controller app (mobile or web)
- ESP32 code with wireless handler
- Video demonstration of remote control
- Integration guide for other modules

## Integration Requirements
This module must work seamlessly with:
- Module 1 (Navigator) - seamlessly switch between autonomous and manual control
- Module 3 (Dashboard) - share wireless connection for telemetry
- Module 4 (Vision AI) - coordinate control inputs

## Evaluation Criteria
- ✅ Wireless connection is stable and responsive
- ✅ All control commands work reliably
- ✅ Protocol is well-documented
- ✅ Manual/autonomous mode switching works
- ✅ Interface is user-friendly
