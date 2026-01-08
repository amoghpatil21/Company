package com.company.employeemanagement.controller;

import com.company.employeemanagement.dto.AuthResponse;
import com.company.employeemanagement.dto.LoginRequest;
import com.company.employeemanagement.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

        private final AuthService authService;
        private final com.company.employeemanagement.service.JwtService jwtService;
        private final com.company.employeemanagement.repository.AuditLogRepository auditLogRepository;
        private final com.company.employeemanagement.repository.UserRepository userRepository;

        @GetMapping("/health")
        public ResponseEntity<String> healthCheck() {
                return ResponseEntity.ok("System Online");
        }

        @GetMapping("/setup-required")
        public ResponseEntity<Boolean> isSetupRequired() {
                boolean setupRequired = userRepository.count() == 0;
                return ResponseEntity.ok(setupRequired);
        }

        @PostMapping("/register")
        public ResponseEntity<?> register(
                        @RequestBody com.company.employeemanagement.dto.RegisterRequest registerRequest) {
                try {
                        authService.registerUser(
                                        registerRequest.getUsername(),
                                        registerRequest.getEmail(),
                                        registerRequest.getPassword(),
                                        registerRequest.getRole());

                        auditLogRepository.save(com.company.employeemanagement.model.AuditLog.builder()
                                        .username(registerRequest.getUsername())
                                        .action("USER_REGISTERED")
                                        .timestamp(java.time.LocalDateTime.now())
                                        .details("New user registered with role: " + registerRequest.getRole())
                                        .build());

                        return ResponseEntity.ok("User registered successfully");
                } catch (RuntimeException e) {
                        auditLogRepository.save(com.company.employeemanagement.model.AuditLog.builder()
                                        .username(registerRequest.getUsername())
                                        .action("REGISTRATION_FAILED_WARN")
                                        .timestamp(java.time.LocalDateTime.now())
                                        .details(e.getMessage())
                                        .build());
                        return ResponseEntity.badRequest().body(e.getMessage());
                }
        }

        @PostMapping("/login")
        public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
                try {
                        Authentication authentication = authService.authenticate(
                                        loginRequest.getUsername(),
                                        loginRequest.getPassword());

                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        // Generate JWT
                        org.springframework.security.core.userdetails.UserDetails userDetails = (org.springframework.security.core.userdetails.UserDetails) authentication
                                        .getPrincipal();

                        java.util.Map<String, Object> extraClaims = new java.util.HashMap<>();
                        extraClaims.put("roles", userDetails.getAuthorities().stream()
                                        .map(item -> item.getAuthority())
                                        .collect(Collectors.toList()));

                        String jwtToken = jwtService.generateToken(userDetails, extraClaims);

                        Set<String> roles = userDetails.getAuthorities().stream()
                                        .map(item -> item.getAuthority())
                                        .collect(Collectors.toSet());

                        auditLogRepository.save(com.company.employeemanagement.model.AuditLog.builder()
                                        .username(loginRequest.getUsername())
                                        .action("LOGIN_SUCCESS")
                                        .timestamp(java.time.LocalDateTime.now())
                                        .details("User logged in successfully")
                                        .build());

                        return ResponseEntity.ok(AuthResponse.builder()
                                        .username(loginRequest.getUsername())
                                        .roles(roles)
                                        .message("Login Successful")
                                        .token(jwtToken)
                                        .build());
                } catch (Exception e) {
                        // Log fail
                        auditLogRepository.save(java.util.Objects
                                        .requireNonNull(com.company.employeemanagement.model.AuditLog.builder()
                                                        .username(loginRequest.getUsername())
                                                        .action("LOGIN_FAILED")
                                                        .timestamp(java.time.LocalDateTime.now())
                                                        .details(e.getMessage())
                                                        .build()));
                        throw e;
                }
        }
}
