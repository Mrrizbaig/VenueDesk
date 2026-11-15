
package com.springproject.EventManagement.Booking.dto;

import java.time.LocalDateTime;

public class CustomerResponse {
    private Long id;
    private String fullName;
    private String mobileNumber;
    private String email;
    private String address;
    private LocalDateTime createdAt;

    public CustomerResponse(
            Long id,
            String fullName,
            String mobileNumber,
            String email,
            String address,
            LocalDateTime createdAt
    ) {
        this.id = id;
        this.fullName = fullName;
        this.mobileNumber = mobileNumber;
        this.email = email;
        this.address = address;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public String getEmail() {
        return email;
    }

    public String getAddress() {
        return address;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
