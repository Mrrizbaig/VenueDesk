package com.springproject.EventManagement.auth.dto;

public record AuthResponse(
        String message,
        String token,
        Long userId,
        String fullName,
        String mobileNumber,
        String role
) {
}