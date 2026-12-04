
package com.springproject.EventManagement.Booking.entity;

import com.springproject.EventManagement.Venue.entity.TimingPreset;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "booking_sessions",
        indexes = {
                @Index(
                        name = "idx_sessions_booking",
                        columnList = "booking_id"
                ),
                @Index(
                        name = "idx_sessions_start_end",
                        columnList = "start_at,end_at"
                )
        }
)
public class BookingSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Multiple sessions can belong to one booking.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    // The preset selected for this booking session.
    // Nullable temporarily to accommodate existing sessions.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "timing_preset_id")
    private TimingPreset timingPreset;

    // Actual date and time, derived from the selected preset.
    // Retained for existing availability and overlap validation.
    @Column(name = "start_at", nullable = false)
    private LocalDateTime startAt;

    @Column(name = "end_at", nullable = false)
    private LocalDateTime endAt;

    // Allows an individual session to be cancelled
    // without cancelling the entire booking.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BookingSessionStatus status = BookingSessionStatus.ACTIVE;

    public BookingSession() {
    }

    public Long getId() {
        return id;
    }

    public Booking getBooking() {
        return booking;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
    }

    public TimingPreset getTimingPreset() {
        return timingPreset;
    }

    public void setTimingPreset(TimingPreset timingPreset) {
        this.timingPreset = timingPreset;
    }

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public void setStartAt(LocalDateTime startAt) {
        this.startAt = startAt;
    }

    public LocalDateTime getEndAt() {
        return endAt;
    }

    public void setEndAt(LocalDateTime endAt) {
        this.endAt = endAt;
    }

    public BookingSessionStatus getStatus() {
        return status;
    }

    public void setStatus(BookingSessionStatus status) {
        this.status = status;
    }
}
