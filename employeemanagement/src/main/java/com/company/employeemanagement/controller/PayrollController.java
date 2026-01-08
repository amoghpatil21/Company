package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.Payroll;
import com.company.employeemanagement.service.PayrollService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PayrollController {

    private final PayrollService payrollService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<Payroll> getPayroll(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Integer year) {

        if (month == null || year == null) {
            LocalDate now = LocalDate.now();
            month = now.getMonth().name();
            year = now.getYear();
        }
        return payrollService.getPayrollByMonthAndYear(month, year);
    }

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<Payroll>> generatePayroll(@RequestBody Map<String, Object> request) {
        String month = (String) request.get("month");
        Integer year = (Integer) request.get("year");

        if (month == null || year == null) {
            LocalDate now = LocalDate.now();
            month = now.getMonth().name();
            year = now.getYear();
        }

        return ResponseEntity.ok(payrollService.generatePayrollForMonth(java.util.Objects.requireNonNull(month), year));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public Payroll updatePayroll(@PathVariable String id, @RequestBody Payroll payroll) {
        return payrollService.updatePayroll(java.util.Objects.requireNonNull(id), payroll);
    }

    @PostMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public Payroll markAsPaid(@PathVariable String id) {
        return payrollService.markAsPaid(java.util.Objects.requireNonNull(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Void> deletePayroll(@PathVariable String id) {
        payrollService.deletePayroll(java.util.Objects.requireNonNull(id));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my-payroll")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<Payroll> getMyPayroll() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String currentUsername = authentication.getName();
        return payrollService.getEmployeePayroll(currentUsername);
    }
}
