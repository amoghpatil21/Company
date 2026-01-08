package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.LeaveRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface LeaveRequestRepository extends MongoRepository<LeaveRequest, String> {
    List<LeaveRequest> findByEmployeeId(String employeeId);

    List<LeaveRequest> findByStatus(String status);

    long countByStatus(String status);
}
