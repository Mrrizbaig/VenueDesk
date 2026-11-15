
package com.springproject.EventManagement.Booking.repository;

import com.springproject.EventManagement.Booking.entity.Customer;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    // Find customers using their mobile number.
    List<Customer> findByMobileNumber(String mobileNumber);

    // Search customers by name, ignoring capitalization.
    List<Customer> findByFullNameContainingIgnoreCase(String fullName);
}
