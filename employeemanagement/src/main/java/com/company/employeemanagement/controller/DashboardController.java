package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.EmployeeStatus;
import com.company.employeemanagement.repository.AuditLogRepository;
import com.company.employeemanagement.repository.EmployeeRepository;
import com.company.employeemanagement.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DashboardController {

        private final EmployeeRepository employeeRepository;
        private final LeaveRequestRepository leaveRequestRepository;
        private final AuditLogRepository auditLogRepository;
        private final com.company.employeemanagement.repository.UserRepository userRepository;

        @GetMapping("/stats")
        @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
        public ResponseEntity<Map<String, Object>> getDashboardStats() {
                Map<String, Object> stats = new HashMap<>();

                // 1. Organization Health
                stats.put("totalEmployees", employeeRepository.count());
                stats.put("employeesOnLeave", employeeRepository.countByStatus(EmployeeStatus.ON_LEAVE));

                long attrition = employeeRepository.countByStatus(EmployeeStatus.TERMINATED)
                                + employeeRepository.countByStatus(EmployeeStatus.RESIGNED);
                stats.put("attritionCount", attrition);

                // Active vs Inactive Users (Simple approximation based on employee status for
                // now)
                // Ideally checking last login, but status is a good proxy for "Active
                // Employees"
                stats.put("activeEmployees", employeeRepository.countByStatus(EmployeeStatus.ACTIVE));
                stats.put("inactiveEmployees",
                                employeeRepository.count() - employeeRepository.countByStatus(EmployeeStatus.ACTIVE));

                // 2. Role & Access Audit
                stats.put("failedLoginAttempts", auditLogRepository.countByAction("LOGIN_FAILED"));
                stats.put("roleChanges", auditLogRepository.countByAction("ROLE_CHANGE"));

                // Mocking locked accounts for now as we don't have account locking implementing
                // in Auth yet
                // But we can check for users with no roles or explicitly disabled if we had
                // that field
                stats.put("lockedAccounts", 0L);

                // Privilege escalations (e.g. ROLE_CHANGE to ADMIN)
                // We calculate this by checking audit logs for 'ROLE_CHANGE' where details
                // contain 'ADMIN'
                // This is a simplified check.
                long privilegeEscalations = auditLogRepository.findAll().stream()
                                .filter(log -> "ROLE_CHANGE".equals(log.getAction())
                                                && log.getDetails().contains("ADMIN"))
                                .count();
                stats.put("privilegeEscalations", privilegeEscalations);

                // 3. Critical Alerts
                stats.put("pendingApprovals", leaveRequestRepository.countByStatus("PENDING"));

                // Payroll Anomalies: Salary is 0 or null
                long payrollAnomalies = employeeRepository.findAll().stream()
                                .filter(e -> e.getSalary() == null || e.getSalary() == 0)
                                .count();
                stats.put("payrollAnomalies", payrollAnomalies);

                // Employees w/o Dept or Manager (checking Dept for now)
                long unassignedProfile = employeeRepository.findAll().stream()
                                .filter(e -> e.getDepartment() == null || e.getDepartment().isEmpty()
                                                || "Unassigned".equalsIgnoreCase(e.getDepartment()))
                                .count();
                stats.put("incompleteProfiles", unassignedProfile);

                // Inactive Accounts (> 90 days)
                stats.put("inactiveUsers",
                                userRepository.countByLastActiveAtBefore(java.time.LocalDateTime.now().minusDays(90)));

                // HR Metrics (New Hires)
                stats.put("newHires",
                                employeeRepository.countByJoiningDateAfter(java.time.LocalDate.now().minusDays(30)));

                return ResponseEntity.ok(stats);

        }

        @GetMapping("/audit-logs")
        @PreAuthorize("hasAnyRole('ADMIN')")
        public ResponseEntity<java.util.List<com.company.employeemanagement.model.AuditLog>> getAuditLogs() {
                return ResponseEntity.ok(auditLogRepository.findAll(org.springframework.data.domain.Sort
                                .by(org.springframework.data.domain.Sort.Direction.DESC, "timestamp")));
        }
}
