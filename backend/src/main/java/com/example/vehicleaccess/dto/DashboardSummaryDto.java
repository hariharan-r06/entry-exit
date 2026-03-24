package com.example.vehicleaccess.dto;

import lombok.Data;
import lombok.AllArgsConstructor;

@Data
@AllArgsConstructor
public class DashboardSummaryDto {
    private long totalVehiclesToday;
    private long currentlyParked;
    private double totalRevenue;
}
