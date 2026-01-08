package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.Candidate;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CandidateRepository extends MongoRepository<Candidate, String> {
    List<Candidate> findByJobPostId(String jobPostId);
}
