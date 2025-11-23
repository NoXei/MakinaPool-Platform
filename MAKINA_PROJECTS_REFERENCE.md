# Makina Masters Projects Quick Reference

## All Projects Overview

| # | Project | Stars | Focus Area |
|---|---------|-------|------------|
| 1 | Smart Light System | 4⭐ | IoT, Home Automation, ML |
| 2 | AI Security Sentry | 4⭐ | Computer Vision, Surveillance |
| 3 | Environment Monitoring Station | 4⭐ | Sensors, Cloud, Chatbot AI |
| 4 | Smart Rover Assistant | 4⭐ | Robotics, Wireless Control, Vision |
| 5 | The Pathfinder (Line Follower) | 4⭐ | Classic Robotics, Control Systems |
| 6 | The Smart Gatekeeper | 4⭐ | RFID, Access Control, Security |
| 7 | The Steady Hand (Gyro Stabilizer) | 4⭐ | Physics, PID Control, Sensors |
| 8 | Print-a-Bot | 5⭐ | 3D Printing, Design for Manufacturing |

## Star Progression System

Each project (except Print-a-Bot) follows a 4-star progression:

### ⭐ Star 1 - Foundation
Basic hardware setup and fundamental concepts

### ⭐⭐ Star 2 - Connectivity
Adding communication, control, or data logging

### ⭐⭐⭐ Star 3 - Integration
Cloud services, advanced features, or complex systems

### ⭐⭐⭐⭐ Star 4 - Intelligence
AI, machine learning, or advanced algorithms

## Project Details

### 1. Smart Light System
**Hardware:** ESP32, Relay, Ultrasonic Sensor, Cloud Platform  
**Journey:** Motion Light → Wi-Fi Control → Smart Home Integration → Predictive AI  
**Skills:** IoT basics, web development, cloud services, machine learning

### 2. AI Security Sentry
**Hardware:** Raspberry Pi, Camera, PIR Sensor, ML Framework  
**Journey:** Time-lapse → Motion Detection → Live Streaming → Object Detection  
**Skills:** Python, computer vision, OpenCV, TensorFlow Lite

### 3. Environment Monitoring Station
**Hardware:** ESP32, DHT22, MQ-135, LCD, Cloud Platform  
**Journey:** Local Display → Cloud Logging → Anomaly Detection → AI Chatbot  
**Skills:** Multiple sensors, data analysis, NLP, chatbot development

### 4. Smart Rover Assistant
**Hardware:** Arduino/ESP32, Motors, Ultrasonic, ESP32-CAM  
**Journey:** Obstacle Avoidance → Wireless Control → Web Dashboard → Vision AI  
**Skills:** Robotics basics, wireless protocols, real-time systems, computer vision

### 5. The Pathfinder (Line Follower)
**Hardware:** Arduino, IR Sensors, Motor Driver  
**Journey:** Calibration → Bang-Bang Control → PWM Speed → Smart Recovery  
**Skills:** Sensor calibration, control algorithms, PWM, state machines

### 6. The Smart Gatekeeper
**Hardware:** Raspberry Pi, RC522 RFID, LEDs, Sound Sensor  
**Journey:** ID Reading → Database Logic → Cloud Logging → Wake-on-Sound  
**Skills:** RFID technology, databases, API integration, power management

### 7. The Steady Hand (Gyro Stabilizer)
**Hardware:** Arduino, L3G4200D/MPU6050, Servos  
**Journey:** Data Reading → Direct Control → Stabilization → PID Control  
**Skills:** Gyroscope data, servo control, physics, PID tuning

### 8. Print-a-Bot
**Hardware:** 3D Printer, Calipers, CAD Software  
**Journey:** Calibration → Slicer Mastery → Component Design → Bonus Challenges  
**Skills:** 3D printing, CAD design, tolerances, Design for Manufacturing

## Total Possible Stars

- 7 projects × 4 stars = **28 stars**
- Print-a-Bot = **5 stars**
- **Total: 33 stars** (+ bonuses)

## Recommended Order

### For Beginners:
1. Start with **The Pathfinder** (most structured, classic robotics)
2. Then **Smart Light System** (IoT introduction)
3. Then **Smart Gatekeeper** (authentication concepts)

### For Makers:
1. **Print-a-Bot** (essential skill for all projects)
2. **Smart Rover Assistant** (mobile robotics)
3. **The Steady Hand** (advanced control)

### For Developers:
1. **AI Security Sentry** (computer vision)
2. **Environment Monitoring Station** (data science)
3. **Smart Light System** (full-stack IoT)

## Hardware Kits Suggestion

### Basic Starter Kit (~$50)
- Arduino Uno + ESP32
- Breadboard + jumper wires
- Sensors: Ultrasonic, DHT22, IR
- Motors + L298N driver
- LEDs, resistors, basic components

### Advanced Kit (~$150)
- Raspberry Pi 4
- ESP32-CAM
- Gyroscope (MPU6050)
- RFID reader (RC522)
- Quality servo motors
- Camera module

### Premium Kit (~$300)
- All of above +
- 3D Printer access
- Quality sensors (MQ-135, PIR)
- Development boards variety
- Complete robot chassis

## Management Commands

```bash
# Validate projects format
./projects.sh validate

# Load projects into database
./projects.sh load

# Export projects from database
./projects.sh export

# Database management
./db.sh status    # Check DB status
./db.sh shell     # Open psql
./db.sh backup    # Create backup
```

## Adding Custom Projects

1. Generate UUID: `uuidgen | tr '[:upper:]' '[:lower:]'`
2. Edit `backend/src/data/projects.json`
3. Validate: `./projects.sh validate`
4. Load: `./projects.sh load`

See `PROJECTS_PERSISTENCE.md` for detailed instructions.
