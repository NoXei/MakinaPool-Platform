## Overview

This module establishes the foundation of the gyro stabilizer by setting up and calibrating the MPU6050 gyroscope sensor to provide accurate orientation data, including I2C communication, sensor calibration, and data visualization for reliable angle measurements.

## Requirements

Set up and calibrate a gyroscope sensor (MPU6050) to provide accurate orientation data for the stabilization system, including establishing I2C communication, performing sensor calibration for zero offset, and implementing data visualization to ensure reliable angle measurements.

---

## Deliverables

- Calibrated sensor code with offset correction
- Data visualization graphs showing X, Y, Z angles
- Calibration documentation with offset values
- Sensor mounting and orientation documentation
- Noise level measurements when stationary

---

## Integration Notes

### For Module 2 (Puppet)
- **→ Module 2** needs your calibrated angle readings for direct servo control
- Provide angle values in degrees (not raw sensor data)
- Ensure calibrated readings (zero when flat)
- Maintain update rate of 50Hz minimum
- Keep noise level under ±2° when stationary

### Data Flow
- MPU6050 Sensor → I2C Bus → Arduino Uno → Serial Output → Visualization

---

## Room for Creativity

Explore innovative approaches to sensor calibration, data filtering, or visualization techniques. Consider custom mounting solutions, advanced filtering algorithms, or unique ways to present orientation data that enhance the foundation for your stabilization system.
