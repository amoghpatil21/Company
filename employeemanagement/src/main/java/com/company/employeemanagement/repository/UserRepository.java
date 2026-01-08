package com.company.employeemanagement.repository;

import com.company.employeemanagement.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);

    Boolean existsByUsername(String username);

    Boolean existsByEmail(String email);

    long countByLastActiveAtAfter(java.time.LocalDateTime time);

    long countByLastActiveAtBefore(java.time.LocalDateTime time);
}
