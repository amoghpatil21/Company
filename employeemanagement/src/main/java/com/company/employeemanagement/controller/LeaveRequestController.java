package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.LeaveRequest;
import com.company.employeemanagement.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LeaveRequestController {

    private final LeaveRequestRepository leaveRequestRepository;
    private final com.company.employeemanagement.repository.EmployeeRepository employeeRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<LeaveRequest> getAllLeaves() {
        return leaveRequestRepository.findAll();
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<LeaveRequest> getPendingLeaves() {
        return leaveRequestRepository.findByStatus("PENDING");
    }

    @GetMapping("/my-leaves")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<LeaveRequest> getMyLeaves() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String currentUsername = authentication.getName();

        com.company.employeemanagement.model.Employee employee = employeeRepository.findByEmail(currentUsername)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        return leaveRequestRepository.findByEmployeeId(employee.getId());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<LeaveRequest> updateLeaveStatus(@PathVariable @org.springframework.lang.NonNull String id,
            @RequestParam @org.springframework.lang.NonNull String status) {
        return leaveRequestRepository.findById(id)
                .map(leave -> {
                    leave.setStatus(status);
                    return ResponseEntity.ok(leaveRequestRepository.save(leave));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public LeaveRequest applyForLeave(@RequestBody LeaveRequest leaveRequest) {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String currentUsername = authentication.getName();

        com.company.employeemanagement.model.Employee employee = employeeRepository.findByEmail(currentUsername)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        leaveRequest.setEmployeeId(employee.getId());
        leaveRequest.setEmployeeName(employee.getFirstName() + " " + employee.getLastName());
        leaveRequest.setStatus("PENDING");
        return leaveRequestRepository.save(leaveRequest);
    }
}
