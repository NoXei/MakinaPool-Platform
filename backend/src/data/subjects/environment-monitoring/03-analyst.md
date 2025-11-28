## Overview

You are building the **intelligence layer** that turns raw sensor data into safety insights. Your job is to analyze environmental readings, detect dangerous anomalies like gas leaks or fire conditions, classify severity, and trigger immediate alerts when something is wrong.

This is where data becomes actionable. When a rapid temperature spike indicates a potential fire, or when air quality suddenly drops to hazardous levels, your system should detect it *within seconds* and alert the appropriate parties.

---

## Requirements

> **💡 Tip**: Start with simple threshold + rate-of-change detection. ML is overkill for most environmental anomalies.

---

## Requirements

Analyze environmental readings, detect dangerous anomalies like gas leaks or fire conditions, classify severity, and trigger immediate alerts when something is wrong, turning raw sensor data into safety insights.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

You analyze data from earlier modules and alert through their systems:

- **← Module 1** provides raw sensor readings
- **← Module 2** provides historical data via API and alert infrastructure
- **→ Module 4** may query your detection history for chatbot context
- **→ Module 6** needs your test results and detection demos

**Critical Handoffs**:
- Use Module 2's API to fetch historical data for baseline calculation
- Trigger Module 2's alert system when anomalies detected
- Log all detections to a format Module 4 can query

---

## Room for Creativity

Develop innovative anomaly detection algorithms beyond simple thresholds, create custom severity classification systems, design unique alert escalation methods, or explore creative ways to analyze environmental patterns and predict potential issues.
