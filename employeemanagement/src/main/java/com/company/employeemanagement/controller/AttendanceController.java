package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.Attendance;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AttendanceController {

    private final com.company.employeemanagement.service.AttendanceService attendanceService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    @GetMapping("/today")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<Attendance> getTodayAttendance() {
        return attendanceService.getTodayAttendance();
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<Attendance> getHistory(@RequestParam String startDate, @RequestParam String endDate) {
        return attendanceService.getHistory(LocalDate.parse(startDate), LocalDate.parse(endDate));
    }

    @GetMapping("/my-attendance")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<Attendance> getMyAttendance() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String currentUsername = authentication.getName();
        return attendanceService.getEmployeeAttendance(currentUsername);
    }

    @PostMapping("/check-in/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public Attendance checkIn(@PathVariable String employeeId) {
        return attendanceService.checkIn(employeeId);
    }

    @PutMapping("/check-out/{attendanceId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public Attendance checkOut(@PathVariable String attendanceId) {
        return attendanceService.checkOut(attendanceId);
    }

    @PostMapping("/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public Attendance markStatus(@RequestBody java.util.Map<String, String> payload) {
        String employeeId = payload.get("employeeId");
        String status = payload.get("status");
        LocalDate date = LocalDate.parse(payload.get("date"));
        return attendanceService.markStatus(employeeId, status, date);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public void deleteAttendance(@PathVariable String id) {
        attendanceService.deleteAttendance(id);
    }
}
