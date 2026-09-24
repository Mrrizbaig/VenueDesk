package com.springproject.EventManagement.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Full name is required")
        @Size(
                min =3,
                max = 100,
                message = "Full name must be between 3 and 100 characters"
        )
        String fullName,

        @NotBlank(message = "Mobile number is required")
        @Pattern(
                regexp = "^[6-9]\\d{9}$",
                message = "Enter a valid 10-digit mobile number"
        )
        String mobileNumber,

        @NotBlank(message = "Password is required")
        @Size(
                min = 5,
                max = 72,
                message = "Password must be between 5 and 72 characters"
        )
        String password,

        @NotBlank(message = "Please confirm your password")
        String confirmPassword
) {
}