package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.Candidate;
import com.company.employeemanagement.model.JobPost;
import com.company.employeemanagement.service.RecruitmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruitment")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RecruitmentController {

    private final RecruitmentService recruitmentService;

    @PostMapping("/jobs")
    @PreAuthorize("hasRole('HR') or hasRole('ADMIN')")
    public ResponseEntity<JobPost> createJobPost(@RequestBody JobPost jobPost) {
        return ResponseEntity.ok(recruitmentService.createJobPost(jobPost));
    }

    @GetMapping("/jobs")
    @PreAuthorize("hasRole('HR') or hasRole('ADMIN')")
    public ResponseEntity<List<JobPost>> getAllJobPosts() {
        return ResponseEntity.ok(recruitmentService.getAllJobPosts());
    }

    @PostMapping("/apply")
    @PreAuthorize("hasRole('HR') or hasRole('ADMIN')") // For now, HR manually adds candidates
    public ResponseEntity<Candidate> applyForJob(@RequestBody Candidate candidate) {
        return ResponseEntity.ok(recruitmentService.applyForJob(candidate));
    }

    @GetMapping("/candidates/{jobId}")
    @PreAuthorize("hasRole('HR') or hasRole('ADMIN')")
    public ResponseEntity<List<Candidate>> getCandidatesByJobId(@PathVariable String jobId) {
        return ResponseEntity.ok(recruitmentService.getCandidatesByJobId(jobId));
    }

    @PutMapping("/candidates/{candidateId}/status")
    @PreAuthorize("hasRole('HR') or hasRole('ADMIN')")
    public ResponseEntity<Candidate> updateCandidateStatus(@PathVariable String candidateId,
            @RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(recruitmentService.updateCandidateStatus(candidateId, payload.get("status")));
    }
}
