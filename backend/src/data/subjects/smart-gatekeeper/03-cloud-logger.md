## Overview

Connect your access control system to the cloud for remote monitoring, attendance tracking, and real-time alerts. This module transforms your local gatekeeper into an IoT device, enabling you to monitor access from anywhere in the world. You'll learn API integration, OAuth authentication, and real-time data synchronization.

The architecture connects your **Local System** (Raspberry Pi generating access events with timestamp, UID, status, and name) via HTTPS and OAuth2 to **Cloud Services** (Google Cloud with Google Sheets API for the Access Log Sheet). A local JSON/SQLite backup is maintained for reliability. **Monitoring Devices** (phones, tablets, browsers) can access the cloud dashboard to view charts, stats, and receive email/push notifications.

---

## Cloud Integration Options

### Primary: Google Sheets (Recommended)

Google Sheets offers several advantages: it's **Free** (no cost for small usage), **Easy to share** (simple link sharing), **Real-time** (updates instantly), requires **No server** (Google hosts everything), has **Charts built-in** (easy visualization), and has a **Mobile app** (view on phone).

### Alternative Options

**Firebase** offers a real-time database and mobile SDK, but has more complex setup. **AWS DynamoDB** is scalable and powerful, but requires an AWS account. **Airtable** has a beautiful UI and API, but has rate limits. **IFTTT** provides easy webhooks, but offers limited customization.

---

## Google Sheets Setup

### Step 1: Create Google Cloud Project

### Step 2: Create and Share Sheet

To set up your Google Sheet:

1. Create a new Google Sheet named "Smart Gatekeeper Access Log"
2. Set up columns in row 1: **A**: Timestamp, **B**: UID, **C**: Status, **D**: Name, **E**: Role, **F**: Notes
3. Share with Service Account: Click "Share" → Add your-service-account@your-project.iam.gserviceaccount.com → Set permission to Editor → Click "Send" (ignore "not found" warning)
4. Copy the Spreadsheet ID from the URL: `https://docs.google.com/spreadsheets/d/[THIS_IS_YOUR_ID]/edit`

---

## Requirements

Connect your access control system to the cloud for remote monitoring, attendance tracking, and real-time alerts, transforming your local gatekeeper into an IoT device that can be monitored from anywhere.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

### From Module 2
- **← Module 2** provides the local logging functions you're extending to cloud
- Import local logging functions
- Maintain local backup of all events
- Use same event format

### For Module 4 (Wake-on-Sound)
- **→ Module 4** needs your cloud logging for power management monitoring
- Your cloud logger must:
- Log system wake events
- Track power state changes
- Report uptime statistics

### For Module 5 (3D Design)
- **→ Module 5** needs your cloud connectivity requirements for enclosure design
- Document antenna and connectivity needs

### For Module 6 (Content)
- **→ Module 6** needs your cloud dashboard for demo screenshots
- Provide real-time logging demonstrations

---

## Room for Creativity

Design innovative cloud dashboards and data visualizations, experiment with different cloud platforms and API integrations, create custom alerting systems and remote monitoring features, or develop unique ways to analyze access patterns and security metrics.
