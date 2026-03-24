package com.example.vehicleaccess.repository;

import com.example.vehicleaccess.model.AccessLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

public interface AccessLogRepository extends JpaRepository<AccessLog, Long> {
    Optional<AccessLog> findTopByVehicleVehicleNumberAndStatusOrderByIdDesc(String vehicleNumber, String status);
    List<AccessLog> findByVehicleVehicleNumberOrderByEntryTimeDesc(String vehicleNumber);
    long countByStatus(String status);
    long countByEntryTimeAfter(LocalDateTime time);
    
    @Query("SELECT SUM(a.amountCharged) FROM AccessLog a WHERE a.exitTime > :startOfDay")
    Double sumRevenueSince(@Param("startOfDay") LocalDateTime startOfDay);
}
