package com.company.employeemanagement.service;

import com.company.employeemanagement.model.Role;
import com.company.employeemanagement.model.User;
import com.company.employeemanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.company.employeemanagement.repository.AdminRepository adminRepository;
    private final com.company.employeemanagement.repository.HRRepository hrRepository;

    @Override
    public void run(String... args) throws Exception {
        log.info("Starting Data Initialization...");

        createDefaultUserIfNotFound("admin", "admin123", Role.ROLE_ADMIN);
        createDefaultUserIfNotFound("hr", "hr123", Role.ROLE_HR);
        createDefaultUserIfNotFound("employee", "employee123", Role.ROLE_EMPLOYEE);

        log.info("Data Initialization Completed.");
    }

    private void createDefaultUserIfNotFound(String username, String rawPassword, Role role) {
        if (!userRepository.existsByUsername(username)) {
            // "I want that output(becrypted value) to be feed in mongo db... through code
            // itself"
            String encryptedPassword = passwordEncoder.encode(rawPassword);
            String email = username + "@company.com";

            User user = User.builder()
                    .username(username)
                    .email(email)
                    .password(encryptedPassword) // ENCRYPTED HERE
                    .roles(Collections.singleton(role))
                    .build();

            User savedUser = userRepository.save(user);
            log.info("Created default user: {} with role: {}", username, role);

            // Create specific profile in separate collection
            if (role == Role.ROLE_ADMIN) {
                com.company.employeemanagement.model.Admin admin = com.company.employeemanagement.model.Admin.builder()
                        .userId(savedUser.getId())
                        .name("Default " + username)
                        .email(email)
                        .department("Executive")
                        .build();
                adminRepository.save(admin);
                log.info("Created Admin profile for {}", username);

            } else if (role == Role.ROLE_HR) {
                com.company.employeemanagement.model.HR hr = com.company.employeemanagement.model.HR.builder()
                        .userId(savedUser.getId())
                        .name("Default " + username)
                        .email(email)
                        .specialization("Generalist")
                        .build();
                hrRepository.save(hr);
                log.info("Created HR profile for {}", username);
            }
            // Employee profile is usually created via API, but we could add one here if
            // needed.
            // Currently keeping consistent with existing logic where 'employee' user might
            // not have an Employee profile yet or handled elsewhere.

        } else {
            log.info("User {} already exists.", username);
        }
    }
}
