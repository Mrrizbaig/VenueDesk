
package com.springproject.EventManagement.Booking.dto;

import java.util.List;

public class BookingPageResponse {

    private List<BookingResponse> content;

    private int currentPage;
    private int pageSize;

    private long totalElements;
    private int totalPages;

    private boolean last;

    public BookingPageResponse(                  //Constructor
            List<BookingResponse> content,
            int currentPage,
            int pageSize,
            long totalElements,
            int totalPages,
            boolean last
    ) {
        this.content = content;
        this.currentPage = currentPage;
        this.pageSize = pageSize;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
    }

    public List<BookingResponse> getContent() {
        return content;
    }

    public int getCurrentPage() {
        return currentPage;
    }

    public int getPageSize() {
        return pageSize;
    }

    public long getTotalElements() {
        return totalElements;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public boolean isLast() {
        return last;
    }
}
