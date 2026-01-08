package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Employee;
import com.company.employeemanagement.model.PerformanceReview;
import com.company.employeemanagement.repository.EmployeeRepository;
import com.company.employeemanagement.repository.PerformanceReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PerformanceReviewService {

    private final PerformanceReviewRepository performanceReviewRepository;
    private final EmployeeRepository employeeRepository;

    public PerformanceReview createReview(PerformanceReview review) {
        Employee employee = employeeRepository.findById(review.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        review.setEmployeeName(employee.getFirstName() + " " + employee.getLastName());
        if (review.getReviewDate() == null) {
            review.setReviewDate(LocalDate.now());
        }
        return performanceReviewRepository.save(review);
    }

    public List<PerformanceReview> getAllReviews() {
        return performanceReviewRepository.findAll();
    }

    public List<PerformanceReview> getReviewsByEmployee(String employeeId) {
        return performanceReviewRepository.findByEmployeeId(employeeId);
    }

    public void deleteReview(String id) {
        if (!performanceReviewRepository.existsById(id)) {
            throw new RuntimeException("Review not found");
        }
        performanceReviewRepository.deleteById(id);
    }
}
