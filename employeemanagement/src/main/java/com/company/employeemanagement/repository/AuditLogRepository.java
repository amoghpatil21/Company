package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.AuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.LocalDateTime;

public interface AuditLogRepository extends MongoRepository<AuditLog, String> {
    long countByAction(String action);

    long countByActionAndTimestampAfter(String action, LocalDateTime timestamp);
}
