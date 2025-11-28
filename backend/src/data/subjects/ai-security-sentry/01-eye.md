## Overview

You are the **visual foundation** of this security system. Everything your team builds depends on your ability to capture reliable, high-quality images. Your job is to create an automated time-lapse photography system that runs 24/7, organizing footage in a way that makes it easy to review and process.

This is the "bare metal" camera module. No AI, no motion detection yet — just rock-solid image capture with proper timestamps and organization. When you're done, your Pi should be silently taking photos every 10 seconds, building a visual history of everything it sees.

---

## Requirements

Set up a Raspberry Pi with camera for automated time-lapse photography, capturing images every 10 seconds with timestamps and proper organization for 24/7 operation.

> **💡 Tip**: The Pi Camera Module v2 has better low-light performance than most cheap USB webcams. If you go USB, get at least 1080p resolution.

---

## Deliverables

You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.

---

## Integration Notes

Your module is the **visual foundation** for everything else:

- **→ Module 2** will add motion-triggered recording to your capture system
- **→ Module 3** needs your image stream for live broadcasting
- **→ Module 4** needs consistent image quality for AI processing
- **→ Module 5** needs camera dimensions for enclosure design

**Critical**: Keep your code modular! Separate capture, timestamp overlay, and storage functions so Module 2 can extend without rewriting.

---

## Room for Creativity

Explore creative timestamp overlays with location data, implement adaptive capture intervals based on lighting, add image enhancement techniques for low-light conditions, or develop innovative storage organization with metadata tagging and search capabilities.
