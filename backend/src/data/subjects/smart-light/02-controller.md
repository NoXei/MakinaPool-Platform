## Overview

You are transforming a "dumb" light switch into a **connected smart device**. Your job is to give the system a brain that talks to the internet — a web-based dashboard that lets users control the light from their phones, view usage history, and monitor the system remotely.

This is where the project transitions from hardware to software. You'll build on Module 1's foundation by adding Wi-Fi connectivity, a web server, and a responsive interface that makes the smart light actually *smart*.

---

## Requirements

Transform the basic light switch into a connected smart device by adding Wi-Fi connectivity, a web-based dashboard, and usage logging. Create a responsive interface that allows remote control and monitoring of the light system, with REST API endpoints for status, control, and logs.

> **💡 Note**: You're extending Module 1's code, not replacing it. Coordinate closely with the hardware lead.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

You sit in the middle of the data flow:

- **← Module 1** provides the hardware foundation you're extending
- **→ Module 3** will consume your API endpoints and log data
- **→ Module 4** needs your usage logs for ML training
- **→ Module 6** needs your dashboard for demo screenshots

**Critical Handoffs**:
- Expose a clean API that Module 3 can call from the cloud
- Structure log data consistently (timestamp, event type, trigger source)
- Document all endpoints so the cloud engineer can integrate easily

---

## Room for Creativity

Explore creative dashboard designs with intuitive interfaces, add advanced logging features like usage analytics, implement mDNS for easy network access, add physical status LEDs for connection state, or create loading states and visual feedback for better user experience.
