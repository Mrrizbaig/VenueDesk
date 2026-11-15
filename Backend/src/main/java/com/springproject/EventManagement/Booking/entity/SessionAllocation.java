
package com.springproject.EventManagement.Booking.entity;

import com.springproject.EventManagement.Venue.entity.VenueSpace;

import jakarta.persistence.*;

@Entity
@Table(
        name = "session_allocations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_session_space",
                        columnNames = {"session_id", "venue_space_id"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_allocations_venue_space",
                        columnList = "venue_space_id"
                )
        }
)
public class SessionAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The individual booking session requiring this space.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private BookingSession session;

    // The venue space reserved for this session.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "venue_space_id", nullable = false)
    private VenueSpace venueSpace;

    public SessionAllocation() {
    }

    public Long getId() {
        return id;
    }

    public BookingSession getSession() {
        return session;
    }

    public void setSession(BookingSession session) {
        this.session = session;
    }

    public VenueSpace getVenueSpace() {
        return venueSpace;
    }

    public void setVenueSpace(VenueSpace venueSpace) {
        this.venueSpace = venueSpace;
    }
}
