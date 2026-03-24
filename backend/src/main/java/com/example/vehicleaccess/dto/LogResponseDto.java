package com.example.vehicleaccess.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class LogResponseDto {
    private Long id;
    private String vehicleNumber;
    private String vehicleType;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private Long durationMinutes;
    private Double amountCharged;
    private String status;
}
