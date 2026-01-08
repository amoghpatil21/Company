package com.company.employeemanagement.controller;

import com.company.employeemanagement.model.User;
import com.company.employeemanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.lang.NonNull;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/active-count")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public long getActiveUserCount() {
        // Count users active in the last 30 minutes
        return userRepository.countByLastActiveAtAfter(java.time.LocalDateTime.now().minusMinutes(30));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Void> deleteUser(@PathVariable @NonNull String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
