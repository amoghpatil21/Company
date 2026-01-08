package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.Payroll;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PayrollRepository extends MongoRepository<Payroll, String> {
    List<Payroll> findByYear(int year);

    List<Payroll> findByMonthAndYear(String month, int year);

    Optional<Payroll> findByEmployeeIdAndMonthAndYear(String employeeId, String month, int year);

    List<Payroll> findByEmployeeId(String employeeId);

    void deleteByEmployeeId(String employeeId);
}
