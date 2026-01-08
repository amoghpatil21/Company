package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Employee;
import com.company.employeemanagement.model.Payroll;
import com.company.employeemanagement.repository.EmployeeRepository;
import com.company.employeemanagement.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.lang.NonNull;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    public List<Payroll> getPayrollByMonthAndYear(String month, int year) {
        return payrollRepository.findByMonthAndYear(month, year);
    }

    public List<Payroll> getEmployeePayroll(String email) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        return payrollRepository.findByEmployeeId(employee.getId());
    }

    @Transactional
    public List<Payroll> generatePayrollForMonth(@NonNull String month, int year) {
        List<Employee> employees = employeeRepository.findAll();
        List<Payroll> generatedPayrolls = new ArrayList<>();

        for (Employee employee : employees) {
            // Check if payroll already exists for this employee in this month/year
            Optional<Payroll> existing = payrollRepository.findByEmployeeIdAndMonthAndYear(employee.getId(), month,
                    year);

            if (existing.isEmpty()
                    && employee.getStatus() == com.company.employeemanagement.model.EmployeeStatus.ACTIVE) {
                Double baseSalary = employee.getSalary() != null ? employee.getSalary() : 0.0;
                Double bonuses = 0.0;
                Double deductions = 0.0; // Could calculate based on attendance in future

                Payroll payroll = Payroll.builder()
                        .employee(employee)
                        .month(month)
                        .year(year)
                        .baseSalary(baseSalary)
                        .bonuses(bonuses)
                        .deductions(deductions)
                        .netSalary(baseSalary + bonuses - deductions)
                        .status("PENDING")
                        .build();

                Payroll savedPayroll = java.util.Objects.requireNonNull(payrollRepository.save(payroll));
                if (savedPayroll != null) {
                    generatedPayrolls.add(savedPayroll);
                }
            }
        }
        return generatedPayrolls;
    }

    public Payroll updatePayroll(@NonNull String id, Payroll payrollDetails) {
        Payroll payroll = java.util.Objects.requireNonNull(payrollRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payroll not found")));

        payroll.setBonuses(payrollDetails.getBonuses());
        payroll.setDeductions(payrollDetails.getDeductions());
        payroll.setNetSalary(payroll.getBaseSalary() + payrollDetails.getBonuses() - payrollDetails.getDeductions());

        return payrollRepository.save(payroll);
    }

    public Payroll markAsPaid(@NonNull String id) {
        Payroll payroll = java.util.Objects.requireNonNull(payrollRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payroll not found")));

        payroll.setStatus("PAID");
        payroll.setPaymentDate(LocalDate.now());

        return payrollRepository.save(payroll);
    }

    public void deletePayroll(@NonNull String id) {
        if (!payrollRepository.existsById(id)) {
            throw new RuntimeException("Payroll not found");
        }
        payrollRepository.deleteById(id);
    }
}
