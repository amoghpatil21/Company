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
@Document(collection = "job_posts")
public class JobPost {
    @Id
    private String id;
    private String title;
    private String description;
    private String department;
    private String status; // OPEN, CLOSED
    private LocalDateTime postedDate;
}
