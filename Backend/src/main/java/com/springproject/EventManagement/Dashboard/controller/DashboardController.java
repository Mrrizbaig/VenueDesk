
package com.springproject.EventManagement.Dashboard.controller;

// Dashboard DTO
import com.springproject.EventManagement.Dashboard.dto.DashboardResponse;

// Dashboard service
import com.springproject.EventManagement.Dashboard.service.DashboardService;

// Spring HTTP response
import org.springframework.http.ResponseEntity;

// Spring REST annotations
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    // Constructor injection for DashboardService.
    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    // Retrieve dashboard overview for the selected venue.
    @GetMapping("/venues/{venueId}/overview")
    public ResponseEntity<DashboardResponse> getDashboardOverview(
            @PathVariable("venueId") Long venueId
    ) {

        DashboardResponse response =
                dashboardService.getDashboardOverview(venueId);

        return ResponseEntity.ok(response);
    }
}
