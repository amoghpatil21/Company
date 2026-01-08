package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.PerformanceReview;
import com.company.employeemanagement.service.PerformanceReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PerformanceReviewController {

    private final PerformanceReviewService performanceReviewService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public PerformanceReview createReview(@RequestBody PerformanceReview review) {
        return performanceReviewService.createReview(review);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<PerformanceReview> getAllReviews() {
        return performanceReviewService.getAllReviews();
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public List<PerformanceReview> getEmployeeReviews(@PathVariable String employeeId) {
        return performanceReviewService.getReviewsByEmployee(employeeId);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public void deleteReview(@PathVariable String id) {
        performanceReviewService.deleteReview(id);
    }
}
