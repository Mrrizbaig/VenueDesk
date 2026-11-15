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
 /*  Authentication.getName() returns the authenticated user's mobile number.
        Authentication.getAuthorities() contains their role, such as ROLE_OWNER or ROLE_MANAGER.
        The principal is Spring Security's UserDetails, not your application's User entity.   */