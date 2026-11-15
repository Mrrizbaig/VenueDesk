
package com.springproject.EventManagement.Booking.service;

import com.springproject.EventManagement.Booking.dto.CustomerRequest;
import com.springproject.EventManagement.Booking.dto.CustomerResponse;
import com.springproject.EventManagement.Booking.entity.Customer;
import com.springproject.EventManagement.Booking.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Create and persist a new customer.
    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {

        validateRequest(request);

        Customer customer = new Customer();

        customer.setFullName(request.getFullName().trim());
        customer.setMobileNumber(request.getMobileNumber().trim());
        customer.setEmail(normalizeOptionalValue(request.getEmail()));
        customer.setAddress(normalizeOptionalValue(request.getAddress()));

        Customer savedCustomer = customerRepository.save(customer);

        return convertToResponse(savedCustomer);
    }

    // Retrieve a customer using their database ID.
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long customerId) {

        if (customerId == null) {
            throw new IllegalArgumentException("Customer ID is required.");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found.")
                );

        return convertToResponse(customer);
    }

    // Search customers using their exact mobile number.
    @Transactional(readOnly = true)
    public List<CustomerResponse> searchByMobileNumber(String mobileNumber) {

        if (mobileNumber == null || mobileNumber.isBlank()) {
            throw new IllegalArgumentException("Mobile number is required.");
        }

        return customerRepository.findByMobileNumber(mobileNumber.trim())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Search customers whose names contain the supplied text.
    @Transactional(readOnly = true)
    public List<CustomerResponse> searchByName(String name) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Search name is required.");
        }

        return customerRepository
                .findByFullNameContainingIgnoreCase(name.trim())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Update an existing customer's contact information.
    @Transactional
    public CustomerResponse updateCustomer(
            Long customerId,
            CustomerRequest request
    ) {

        if (customerId == null) {
            throw new IllegalArgumentException("Customer ID is required.");
        }

        validateRequest(request);

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found.")
                );

        customer.setFullName(request.getFullName().trim());
        customer.setMobileNumber(request.getMobileNumber().trim());
        customer.setEmail(normalizeOptionalValue(request.getEmail()));
        customer.setAddress(normalizeOptionalValue(request.getAddress()));

        // JPA detects the changes and persists them when the transaction commits.
        return convertToResponse(customer);
    }

    // Basic validation before processing customer data.
    private void validateRequest(CustomerRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Customer details are required.");
        }

        if (request.getFullName() == null ||
                request.getFullName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required.");
        }

        if (request.getMobileNumber() == null ||
                request.getMobileNumber().isBlank()) {
            throw new IllegalArgumentException("Mobile number is required.");
        }
    }

    // Store optional blank values as null instead of empty strings.
    private String normalizeOptionalValue(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    // Convert the entity into the API response DTO.
    private CustomerResponse convertToResponse(Customer customer) {

        return new CustomerResponse(
                customer.getId(),
                customer.getFullName(),
                customer.getMobileNumber(),
                customer.getEmail(),
                customer.getAddress(),
                customer.getCreatedAt()
        );
    }
}
