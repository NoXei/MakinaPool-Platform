## Overview

You are turning the smart light into a **cloud-connected security device**. Your job is to take the local system built by Modules 1 and 2 and give it global reach — push notifications, cloud storage, voice assistant integration, and intelligent alert modes.

This is the "software infrastructure" module. While others handle hardware and local code, you're building the bridge to the cloud. When someone triggers the light while the owner is away, *their phone should buzz with an alert*.

---

## Requirements

Turn the smart light into a cloud-connected security device by setting up cloud database, push notifications, security modes, and voice assistant integration. Enable remote monitoring and alerts when motion is detected in away mode, with proper data retention and notification preferences.

> **💡 Tip**: Firebase is the fastest path to working push notifications. AWS IoT offers more control but has a steeper learning curve.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

You're the glue between local hardware and cloud intelligence:

- **← Module 2** provides the API endpoints you'll consume
- **→ Module 4** needs access to your cloud database for ML training
- **→ Module 6** needs your notification/voice demos for the showcase

**Critical Handoffs**:
- Expose cloud data via REST API or Firebase SDK for Module 4
- Store at least 7 days of historical data for ML training
- Document your cloud structure clearly

---

## Room for Creativity

Explore creative notification designs with customizable alerts, implement advanced security features like panic modes or geofencing, integrate with multiple voice assistants simultaneously, add intelligent alert filtering to reduce spam, or create offline queuing for when cloud connectivity is lost.
