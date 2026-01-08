package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.HR;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface HRRepository extends MongoRepository<HR, String> {
    Optional<HR> findByUserId(String userId);

    Optional<HR> findByEmail(String email);
}
