
package com.springproject.EventManagement.Booking.controller;

import com.springproject.EventManagement.Booking.dto.CustomerRequest;
import com.springproject.EventManagement.Booking.dto.CustomerResponse;
import com.springproject.EventManagement.Booking.service.CustomerService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Create a new customer.
    @PostMapping
    public ResponseEntity<CustomerResponse> createCustomer(
            @Valid @RequestBody CustomerRequest request
    ) {

        CustomerResponse response = customerService.createCustomer(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieve a customer by ID.
    @GetMapping("/{customerId}")
    public ResponseEntity<CustomerResponse> getCustomerById(
            @PathVariable Long customerId
    ) {

        return ResponseEntity.ok(
                customerService.getCustomerById(customerId)
        );
    }

    // Search customers using their mobile number.
    @GetMapping("/search/mobile")
    public ResponseEntity<List<CustomerResponse>> searchByMobileNumber(
            @RequestParam String mobileNumber
    ) {

        return ResponseEntity.ok(
                customerService.searchByMobileNumber(mobileNumber)
        );
    }

    // Search customers by partial name.
    @GetMapping("/search/name")
    public ResponseEntity<List<CustomerResponse>> searchByName(
            @RequestParam String name
    ) {

        return ResponseEntity.ok(
                customerService.searchByName(name)
        );
    }

    // Update an existing customer's information.
    @PutMapping("/{customerId}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable Long customerId,
            @Valid @RequestBody CustomerRequest request
    ) {

        return ResponseEntity.ok(
                customerService.updateCustomer(customerId, request)
        );
    }
}
