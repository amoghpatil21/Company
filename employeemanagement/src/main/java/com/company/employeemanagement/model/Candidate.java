package com.company.employeemanagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "candidates")
public class Candidate {
    @Id
    private String id;
    private String fullName;
    private String email;
    private String phone;
    private String jobPostId;
    private String status; // APPLIED, SHORTLISTED, INTERVIEW, OFFERED, HIRED, REJECTED
    private LocalDateTime appliedDate;
}
