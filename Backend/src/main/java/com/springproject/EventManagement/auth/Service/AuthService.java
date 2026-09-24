package com.springproject.EventManagement.auth.Service;

import com.springproject.EventManagement.User.entity.Role;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;
import com.springproject.EventManagement.auth.dto.AuthResponse;
import com.springproject.EventManagement.auth.dto.LoginRequest;
import com.springproject.EventManagement.auth.dto.RegisterRequest;
import com.springproject.EventManagement.auth.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public void register(RegisterRequest request) {

        // Ensure both password values match
        if (!request.password().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match");
        }

        // Prevent duplicate mobile numbers
        if (userRepository.existsByMobileNumber(request.mobileNumber())) {
            throw new IllegalArgumentException(
                    "An account with this mobile number already exists"
            );
        }

        // Hash the password before storing it
        String hashedPassword =
                passwordEncoder.encode(request.password());

        User user = new User();

        user.setFullName(request.fullName());
        user.setMobileNumber(request.mobileNumber());
        user.setPassword(hashedPassword);
        user.setRole(Role.CUSTOMER);

        userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {

        User user = userRepository
                .findByMobileNumber(request.mobileNumber())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid mobile number or password"
                        )
                );

        // Verify the raw password against the BCrypt hash
        if (!passwordEncoder.matches(
                request.password(),
                user.getPassword()
        )) {
            throw new IllegalArgumentException(
                    "Invalid mobile number or password"
            );
        }

        // Credentials are valid → generate JWT
        String token = jwtService.generateToken(user);

        return new AuthResponse(
                "Login successful",
                token,
                user.getId(),
                user.getFullName(),
                user.getMobileNumber(),
                user.getRole().name()
        );
    }
}