package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Employee;
import com.company.employeemanagement.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.lang.NonNull;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final com.company.employeemanagement.repository.AttendanceRepository attendanceRepository;
    private final com.company.employeemanagement.repository.PayrollRepository payrollRepository;
    private final AuthService authService; // Inject AuthService

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @NonNull
    public Employee createEmployee(@NonNull com.company.employeemanagement.dto.CreateEmployeeRequest request) {
        // 1. Create User account
        authService.registerUser(request.getEmail(), request.getEmail(), request.getPassword(),
                com.company.employeemanagement.model.Role.ROLE_EMPLOYEE);

        // 2. Create Employee record
        Employee employee = Employee.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .department(request.getDepartment())
                .salary(request.getSalary())
                .status(com.company.employeemanagement.model.EmployeeStatus.ACTIVE)
                .joiningDate(java.time.LocalDate.now())
                .build();

        return employeeRepository.save(employee);
    }

    @NonNull
    public Employee getEmployeeById(@NonNull String id) {
        return java.util.Objects.requireNonNull(employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + id)));
    }

    @NonNull
    public Employee updateEmployee(@NonNull String id, @NonNull Employee employeeDetails) {
        Employee employee = getEmployeeById(id);

        employee.setFirstName(employeeDetails.getFirstName());
        employee.setLastName(employeeDetails.getLastName());
        employee.setEmail(employeeDetails.getEmail());
        employee.setDepartment(employeeDetails.getDepartment());
        employee.setSalary(employeeDetails.getSalary());

        return employeeRepository.save(employee);
    }

    public void deleteEmployee(@NonNull String id) {
        Employee employee = getEmployeeById(id);

        // Clean up associated records
        attendanceRepository.deleteByEmployeeId(id);
        payrollRepository.deleteByEmployeeId(id);

        employeeRepository.delete(employee);
    }

    public java.util.Optional<Employee> getEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    public java.util.Optional<Employee> updateEmployeeProfile(String email, java.util.Map<String, String> updates) {
        Employee employee = employeeRepository.findByEmail(email).orElse(null);

        if (employee == null) {
            // Create new Employee if not found (Upsert)
            employee = Employee.builder()
                    .email(email)
                    .firstName(updates.getOrDefault("firstName", "New"))
                    .lastName(updates.getOrDefault("lastName", "Employee"))
                    .department("Unassigned")
                    .status(com.company.employeemanagement.model.EmployeeStatus.ACTIVE)
                    .build();
        }

        if (updates.containsKey("firstName"))
            employee.setFirstName(updates.get("firstName"));
        if (updates.containsKey("lastName"))
            employee.setLastName(updates.get("lastName"));
        if (updates.containsKey("phone"))
            employee.setPhone(updates.get("phone"));
        if (updates.containsKey("address"))
            employee.setAddress(updates.get("address"));

        return java.util.Optional.of(employeeRepository.save(employee));
    }
}
