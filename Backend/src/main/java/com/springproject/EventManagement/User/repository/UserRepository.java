package com.springproject.EventManagement.User.repository;

import com.springproject.EventManagement.User.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>   {
    Optional<User> findByMobileNumber(String mobileNumber);

    boolean existsByMobileNumber(String mobileNumber);   // checks if the mobile number is already registered

    // means select * from users where mobile number = !
}
