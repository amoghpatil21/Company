package com.company.employeemanagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payrolls")
public class Payroll {

    @Id
    private String id;

    @DBRef
    private Employee employee;

    private String month; // e.g., "JANUARY"
    private int year; // e.g., 2026

    private Double baseSalary;
    private Double bonuses;
    private Double deductions;
    private Double netSalary;

    @Builder.Default
    private String status = "PENDING"; // PENDING, PAID

    private LocalDate paymentDate;
}
