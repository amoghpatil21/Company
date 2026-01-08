package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Candidate;
import com.company.employeemanagement.model.JobPost;
import com.company.employeemanagement.repository.CandidateRepository;
import com.company.employeemanagement.repository.JobPostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecruitmentService {

    private final JobPostRepository jobPostRepository;
    private final CandidateRepository candidateRepository;
    private final AuthService authService;
    private final com.company.employeemanagement.repository.EmployeeRepository employeeRepository;

    // Job Post Methods
    public JobPost createJobPost(JobPost jobPost) {
        jobPost.setPostedDate(LocalDateTime.now());
        jobPost.setStatus("OPEN");
        return jobPostRepository.save(jobPost);
    }

    public List<JobPost> getAllJobPosts() {
        return jobPostRepository.findAll();
    }

    // Candidate Methods
    public Candidate applyForJob(Candidate candidate) {
        candidate.setAppliedDate(LocalDateTime.now());
        candidate.setStatus("APPLIED");
        return candidateRepository.save(candidate);
    }

    public List<Candidate> getCandidatesByJobId(String jobId) {
        return candidateRepository.findByJobPostId(jobId);
    }

    public Candidate updateCandidateStatus(String candidateId, String status) {
        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
        // Check if status is changing to HIRED
        if ("HIRED".equalsIgnoreCase(status) && !"HIRED".equalsIgnoreCase(candidate.getStatus())) {
            createEmployeeFromCandidate(candidate);
        }

        candidate.setStatus(status);
        return candidateRepository.save(candidate);
    }

    private void createEmployeeFromCandidate(Candidate candidate) {
        // 1. Create User
        String username = candidate.getEmail(); // Use email as username
        String password = "password123"; // Default password

        com.company.employeemanagement.model.Role employeeRole = com.company.employeemanagement.model.Role.ROLE_EMPLOYEE;

        // Use AuthService to create user securely
        try {
            authService.registerUser(username, candidate.getEmail(), password, employeeRole);
        } catch (Exception e) {
            // User might already exist, log it or handle it.
            // For now, if user exists we might still want to create Employee record if
            // simpler
            System.out.println("User already exists or error creating user: " + e.getMessage());
            // Proceeding to create Employee record assuming User handling is sufficient or
            // manual intervention if fails
        }

        // 2. Create Employee Profile
        String[] nameParts = candidate.getFullName().split(" ", 2);
        String firstName = nameParts[0];
        String lastName = nameParts.length > 1 ? nameParts[1] : "";

        com.company.employeemanagement.model.Employee employee = com.company.employeemanagement.model.Employee.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(candidate.getEmail())
                .phone(candidate.getPhone()) // Corrected from contactNumber
                .department("To be assigned") // Or pull from JobPost
                .position("To be assigned")
                .joiningDate(java.time.LocalDate.now())
                .status(com.company.employeemanagement.model.EmployeeStatus.ACTIVE) // Corrected from employmentStatus
                .salary(0.0) // Manual update required later
                .address("To be updated")
                .build();

        employeeRepository.save(employee);
    }
}
