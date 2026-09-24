package com.springproject.EventManagement.User.dto;

public record UserResponse(
        Long userId,
        String fullName,
        String mobileNumber,
        String role
) {
}