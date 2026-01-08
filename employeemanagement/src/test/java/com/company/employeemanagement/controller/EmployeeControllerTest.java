package com.company.employeemanagement.controller;

import com.company.employeemanagement.dto.CreateEmployeeRequest;
import com.company.employeemanagement.model.Employee;
import com.company.employeemanagement.service.EmployeeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class EmployeeControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockBean
        private EmployeeService employeeService;

        @Autowired
        private ObjectMapper objectMapper;

        @Test
        @WithMockUser(roles = "ADMIN")
        public void createEmployee_WithValidData_ReturnsOk() throws Exception {
                CreateEmployeeRequest request = new CreateEmployeeRequest();
                request.setFirstName("John");
                request.setLastName("Doe");
                request.setEmail("john.doe@example.com");
                request.setDepartment("IT");
                request.setSalary(50000.0);
                request.setPassword("password123");

                Employee employee = Employee.builder()
                                .firstName("John")
                                .lastName("Doe")
                                .email("john.doe@example.com")
                                .department("IT")
                                .salary(50000.0)
                                .build();

                when(employeeService.createEmployee(any(CreateEmployeeRequest.class)))
                                .thenReturn(Objects.requireNonNull(employee));

                mockMvc.perform(post("/api/employees")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                                .andExpect(status().isOk());
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        public void createEmployee_WithInvalidData_ReturnsBadRequest() throws Exception {
                CreateEmployeeRequest request = new CreateEmployeeRequest();
                request.setFirstName(""); // Invalid: Blank
                request.setLastName("Doe");
                request.setEmail("invalid-email"); // Invalid: Email format
                request.setDepartment("IT");
                request.setSalary(-100.0); // Invalid: Negative
                request.setPassword("password123");

                mockMvc.perform(post("/api/employees")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                                .andExpect(status().isBadRequest());
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        public void getEmployeeById_ReturnsOk() throws Exception {
                Employee employee = Employee.builder().id("1").firstName("John").lastName("Doe").build();
                when(employeeService.getEmployeeById("1")).thenReturn(Objects.requireNonNull(employee));

                mockMvc.perform(get("/api/employees/1"))
                                .andExpect(status().isOk());
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        public void updateEmployee_WithValidData_ReturnsOk() throws Exception {
                Employee employee = Employee.builder()
                                .firstName("Jane")
                                .lastName("Doe")
                                .email("jane.doe@example.com")
                                .department("HR")
                                .salary(60000.0)
                                .build();

                when(employeeService.updateEmployee(eq("1"), any(Employee.class)))
                                .thenReturn(Objects.requireNonNull(employee));

                mockMvc.perform(put("/api/employees/1")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(Objects.requireNonNull(objectMapper.writeValueAsString(employee))))
                                .andExpect(status().isOk());
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        public void deleteEmployee_ReturnsNoContent() throws Exception {
                doNothing().when(employeeService).deleteEmployee("1");

                mockMvc.perform(delete("/api/employees/1"))
                                .andExpect(status().isNoContent());
        }
}
