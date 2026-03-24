package com.example.vehicleaccess.service;

import org.springframework.stereotype.Service;

@Service
public class BillingService {

    public double calculateBill(String vehicleType, long durationMinutes) {
        if (durationMinutes <= 0) return 0.0;
        
        long hours = (long) Math.ceil(durationMinutes / 60.0);
        
        if (hours == 0) {
            hours = 1; // Minimum 1 hour charge
        }
        
        double baseCharge = 0;
        double additionalHourCharge = 0;
        
        if (vehicleType.equalsIgnoreCase("Car")) {
            baseCharge = 50.0;
            additionalHourCharge = 20.0;
        } else if (vehicleType.equalsIgnoreCase("Bike")) {
            baseCharge = 30.0;
            additionalHourCharge = 15.0;
        } else if (vehicleType.equalsIgnoreCase("Truck")) {
            baseCharge = 100.0;
            additionalHourCharge = 50.0;
        } else {
            // Default strategy
            baseCharge = 50.0;
            additionalHourCharge = 20.0;
        }
        
        if (hours <= 1) {
            return baseCharge;
        } else {
            return baseCharge + ((hours - 1) * additionalHourCharge);
        }
    }
}
