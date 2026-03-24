package com.example.vehicleaccess.controller;

import com.example.vehicleaccess.dto.*;
import com.example.vehicleaccess.model.*;
import com.example.vehicleaccess.repository.*;
import com.example.vehicleaccess.service.BillingService;
import com.example.vehicleaccess.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow frontend to call
public class VehicleController {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private AccessLogRepository accessLogRepository;

    @Autowired
    private BillingService billingService;

    @Autowired
    private EmailService emailService;

    @PostMapping("/vehicles/entry")
    public ResponseEntity<?> registerEntry(@RequestBody EntryRequestDto request) {
        // Ensure vehicle exists or create new
        Vehicle vehicle = vehicleRepository.findByVehicleNumber(request.getVehicleNumber())
                .map(existing -> {
                    existing.setOwnerPhone(request.getOwnerPhone());
                    existing.setOwnerEmail(request.getOwnerEmail());
                    return vehicleRepository.save(existing);
                })
                .orElseGet(() -> {
                    Vehicle v = new Vehicle();
                    v.setVehicleNumber(request.getVehicleNumber());
                    v.setVehicleType(request.getVehicleType());
                    v.setOwnerName(request.getOwnerName());
                    v.setOwnerPhone(request.getOwnerPhone());
                    v.setOwnerEmail(request.getOwnerEmail());
                    return vehicleRepository.save(v);
                });

        // Check if already parked
        Optional<AccessLog> existingLog = accessLogRepository.findTopByVehicleVehicleNumberAndStatusOrderByIdDesc(request.getVehicleNumber(), "PARKED");
        if (existingLog.isPresent()) {
            return ResponseEntity.badRequest().body("Vehicle is already parked.");
        }

        AccessLog log = new AccessLog();
        log.setVehicle(vehicle);
        log.setEntryTime(LocalDateTime.now());
        log.setStatus("PARKED");
        accessLogRepository.save(log);

        return ResponseEntity.ok("Entry logged successfully");
    }

    @PutMapping("/vehicles/exit/{vehicleNumber}")
    public ResponseEntity<?> registerExit(@PathVariable String vehicleNumber) {
        Optional<AccessLog> optionalLog = accessLogRepository.findTopByVehicleVehicleNumberAndStatusOrderByIdDesc(vehicleNumber, "PARKED");
        if (optionalLog.isEmpty()) {
            return ResponseEntity.badRequest().body("Vehicle is not currently parked.");
        }

        AccessLog log = optionalLog.get();
        log.setExitTime(LocalDateTime.now());
        long duration = ChronoUnit.MINUTES.between(log.getEntryTime(), log.getExitTime());
        // For testing, if duration is 0 (exited immediately), simulate at least 1 min
        if (duration == 0) duration = 1;
        
        log.setDurationMinutes(duration);
        
        double bill = billingService.calculateBill(log.getVehicle().getVehicleType(), duration);
        log.setAmountCharged(bill);
        log.setStatus("COMPLETED");

        accessLogRepository.save(log);

        BillingReceiptDTO receipt = BillingReceiptDTO.builder()
                .ownerName(log.getVehicle().getOwnerName())
                .ownerEmail(log.getVehicle().getOwnerEmail())
                .vehicleNumber(log.getVehicle().getVehicleNumber())
                .vehicleType(log.getVehicle().getVehicleType())
                .entryTime(log.getEntryTime())
                .exitTime(log.getExitTime())
                .durationMinutes(log.getDurationMinutes())
                .amountCharged(log.getAmountCharged())
                .build();
        emailService.sendBillingReceipt(receipt);

        LogResponseDto response = new LogResponseDto();
        response.setId(log.getId());
        response.setVehicleNumber(log.getVehicle().getVehicleNumber());
        response.setVehicleType(log.getVehicle().getVehicleType());
        response.setEntryTime(log.getEntryTime());
        response.setExitTime(log.getExitTime());
        response.setDurationMinutes(log.getDurationMinutes());
        response.setAmountCharged(log.getAmountCharged());
        response.setStatus(log.getStatus());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/logs")
    public ResponseEntity<Page<LogResponseDto>> getAllLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("entryTime").descending());
        Page<AccessLog> logs = accessLogRepository.findAll(pageable);
        
        Page<LogResponseDto> response = logs.map(log -> {
            LogResponseDto dto = new LogResponseDto();
            dto.setId(log.getId());
            dto.setVehicleNumber(log.getVehicle().getVehicleNumber());
            dto.setVehicleType(log.getVehicle().getVehicleType());
            dto.setEntryTime(log.getEntryTime());
            dto.setExitTime(log.getExitTime());
            dto.setDurationMinutes(log.getDurationMinutes());
            dto.setAmountCharged(log.getAmountCharged());
            dto.setStatus(log.getStatus());
            return dto;
        });

        return ResponseEntity.ok(response);
    }

    @GetMapping("/logs/{vehicleNumber}")
    public ResponseEntity<List<LogResponseDto>> getVehicleLogs(@PathVariable String vehicleNumber) {
        List<AccessLog> logs = accessLogRepository.findByVehicleVehicleNumberOrderByEntryTimeDesc(vehicleNumber);
        
        List<LogResponseDto> response = logs.stream().map(log -> {
            LogResponseDto dto = new LogResponseDto();
            dto.setId(log.getId());
            dto.setVehicleNumber(log.getVehicle().getVehicleNumber());
            dto.setVehicleType(log.getVehicle().getVehicleType());
            dto.setEntryTime(log.getEntryTime());
            dto.setExitTime(log.getExitTime());
            dto.setDurationMinutes(log.getDurationMinutes());
            dto.setAmountCharged(log.getAmountCharged());
            dto.setStatus(log.getStatus());
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<DashboardSummaryDto> getDashboardSummary() {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        
        long totalVehiclesToday = accessLogRepository.countByEntryTimeAfter(startOfDay);
        long currentlyParked = accessLogRepository.countByStatus("PARKED");
        Double totalRevenue = accessLogRepository.sumRevenueSince(startOfDay);
        
        if (totalRevenue == null) {
            totalRevenue = 0.0;
        }

        return ResponseEntity.ok(new DashboardSummaryDto(totalVehiclesToday, currentlyParked, totalRevenue));
    }
}
