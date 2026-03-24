package com.example.vehicleaccess.dto;

import lombok.Data;

@Data
public class EntryRequestDto {
    private String vehicleNumber;
    private String vehicleType;
    private String ownerName;
    private String ownerPhone;
    private String ownerEmail;
}
