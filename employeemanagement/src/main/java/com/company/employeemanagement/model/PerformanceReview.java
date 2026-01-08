package com.company.employeemanagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "performance_reviews")
public class PerformanceReview {
    @Id
    private String id;
    private String employeeId;
    private String employeeName;
    private String reviewerId; // Could be manager ID
    private LocalDate reviewDate;
    private Integer rating; // 1-5
    private String comments;
    private String goals; // Future goals
    private String feedback; // Employee feedback
}
