package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Attendance;
import com.company.employeemanagement.model.Employee;
import com.company.employeemanagement.repository.AttendanceRepository;
import com.company.employeemanagement.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    public List<Attendance> getTodayAttendance() {
        return attendanceRepository.findByDate(LocalDate.now());
    }

    public List<Attendance> getHistory(LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findByDateBetween(startDate, endDate);
    }

    public Attendance checkIn(String employeeId) {
        // Check if already checked in today
        List<Attendance> todayRecords = attendanceRepository.findByDate(LocalDate.now());
        Optional<Attendance> existing = todayRecords.stream()
                .filter(a -> a.getEmployeeId().equals(employeeId))
                .findFirst();

        if (existing.isPresent()) {
            throw new RuntimeException("Employee already checked in today.");
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        Attendance attendance = new Attendance();
        attendance.setEmployeeId(employeeId);
        attendance.setEmployeeName(employee.getFirstName() + " " + employee.getLastName());
        attendance.setDate(LocalDate.now());
        attendance.setCheckInTime(LocalDateTime.now());
        attendance.setStatus("PRESENT");

        return attendanceRepository.save(attendance);
    }

    public Attendance checkOut(String attendanceId) {
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new RuntimeException("Attendance record not found"));

        if (attendance.getCheckOutTime() != null) {
            throw new RuntimeException("Already checked out.");
        }

        attendance.setCheckOutTime(LocalDateTime.now());
        return attendanceRepository.save(attendance);
    }

    public Attendance markStatus(String employeeId, String status, LocalDate date) {
        // Check if record exists
        List<Attendance> dayRecords = attendanceRepository.findByDate(date);
        Optional<Attendance> existing = dayRecords.stream()
                .filter(a -> a.getEmployeeId().equals(employeeId))
                .findFirst();

        Attendance attendance;
        if (existing.isPresent()) {
            attendance = existing.get();
        } else {
            Employee employee = employeeRepository.findById(employeeId)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            attendance = new Attendance();
            attendance.setEmployeeId(employeeId);
            attendance.setEmployeeName(employee.getFirstName() + " " + employee.getLastName());
            attendance.setDate(date);
        }

        attendance.setStatus(status);
        // If present, default check-in time if missing? Optional, keep simple for now.
        if ("PRESENT".equals(status) && attendance.getCheckInTime() == null) {
            attendance.setCheckInTime(LocalDateTime.now());
        }

        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getEmployeeAttendance(String email) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        return attendanceRepository.findByEmployeeId(employee.getId());
    }

    public void deleteAttendance(String id) {
        if (!attendanceRepository.existsById(id)) {
            throw new RuntimeException("Attendance record not found");
        }
        attendanceRepository.deleteById(id);
    }
}
