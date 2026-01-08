package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.Admin;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface AdminRepository extends MongoRepository<Admin, String> {
    Optional<Admin> findByUserId(String userId);

    Optional<Admin> findByEmail(String email);
}
