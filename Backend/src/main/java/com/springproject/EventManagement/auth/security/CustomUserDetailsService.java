package com.springproject.EventManagement.auth.security;

import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String mobileNumber)
            throws UsernameNotFoundException {

        User user = userRepository
                .findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "User not found with mobile number: "
                                        + mobileNumber
                        )
                );

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getMobileNumber())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }
}