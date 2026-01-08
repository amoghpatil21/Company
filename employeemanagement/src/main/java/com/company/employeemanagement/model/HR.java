package com.company.employeemanagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "hrs")
public class HR {
    @Id
    private String id;
    private String userId; // Link to User authentication record
    private String name;
    private String email;
    private String specialization; // e.g., Recruitment, Payroll, etc.
}
