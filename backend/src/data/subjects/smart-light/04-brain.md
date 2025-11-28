## Overview

You are adding **intelligence** to the smart light system. Your job is to make the light *predict* when it's needed, not just react to motion. Using machine learning on historical usage data, you'll create a system that turns on the light *before* someone walks into the room.

This is the most advanced software module. You'll collect data from Modules 2 and 3, build ML models, and deploy them to create genuinely intelligent automation. When done right, users will feel like the light "just knows" what they want.

---

## Requirements

Add intelligence to the smart light system by collecting usage data, building ML models, and deploying predictive automation. Create a system that anticipates when the light should turn on based on historical patterns and time-based features, with proper data preprocessing and model evaluation.

> **💡 Tip**: TensorFlow Lite Micro can run on ESP32, but cloud inference (via Firebase Functions) is often easier to start with.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

You depend on data from others and deliver intelligence to the system:

- **← Module 2** provides local usage logs via API
- **← Module 3** provides cloud-stored historical data
- **→ Module 1** receives prediction signals (turn on preemptively)
- **→ Module 6** needs your training visualizations for documentation

**Critical**: Your predictions must integrate smoothly with Module 1's relay control. Coordinate the signal format (MQTT topic? HTTP endpoint? Direct GPIO?).

---

## Room for Creativity

Explore advanced ML techniques like LSTM for sequence prediction, implement confidence thresholds to avoid false positives, create feedback mechanisms for continuous model improvement, add environmental features like ambient light levels, or develop creative feature engineering approaches for better predictions.
