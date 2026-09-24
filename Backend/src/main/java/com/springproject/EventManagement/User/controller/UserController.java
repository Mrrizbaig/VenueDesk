package com.springproject.EventManagement.User.controller;

import com.springproject.EventManagement.User.dto.UserResponse;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(
            Authentication authentication
    ) {

        String mobileNumber = authentication.getName();

        User user = userRepository
                .findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        UserResponse response = new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getMobileNumber(),
                user.getRole().name()
        );

        return ResponseEntity.ok(response);
    }
}