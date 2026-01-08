package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.company.employeemanagement.model.EmployeeStatus;

public interface EmployeeRepository extends MongoRepository<Employee, String> {
    long countByStatus(EmployeeStatus status);

    long countByJoiningDateAfter(java.time.LocalDate date);

    java.util.Optional<Employee> findByEmail(String email);
}
