package com.springproject.EventManagement.User.repository;

import com.springproject.EventManagement.User.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>   {
    // JWT stores the mobile number as its subject,
    // so this method allows us to retrieve the authenticated user from the database.
    Optional<User> findByMobileNumber(String mobileNumber);

    boolean existsByMobileNumber(String mobileNumber);
    // checks if the mobile number is already registered

    // SQL = select * from users where mobile number = !
}

/*   How the authentication flow connects to booking creation???
        1. User logs in with mobile number and password.
        2. JwtService generates a token with the mobile number as its subject.
        3. JwtAuthenticationFilter validates the token.
        4. Spring Security establishes the authenticated principal.
        5. Booking creation obtains the authenticated user and uses their database record as createdBy. */