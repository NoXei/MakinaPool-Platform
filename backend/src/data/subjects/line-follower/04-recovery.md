# Module 4: The Smart Recovery (Memory & State Machine)

## Hardware
- Previous components

## Task
- Implement state machine (Following, Lost, Searching, Found)
- Track last known direction of curve
- If line disappears: robot searches in last curve direction
- Handle gaps in track (up to 5cm)
- Add timeout to prevent infinite searching
- Return to manual override if lost too long

## Goal
Robust navigation handling gaps and interruptions.

## Deliverables
- State machine implementation
- Recovery algorithm code
- Track with intentional gaps
- Demo video showing gap recovery
- State transition diagram
