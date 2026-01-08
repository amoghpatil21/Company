package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.JobPost;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface JobPostRepository extends MongoRepository<JobPost, String> {
    List<JobPost> findByStatus(String status);
}
