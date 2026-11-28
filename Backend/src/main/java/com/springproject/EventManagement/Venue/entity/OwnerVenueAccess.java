
package com.springproject.EventManagement.Venue.entity;

import com.springproject.EventManagement.User.entity.User;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/*
 * Represents an access assignment between an owner and a venue.
 *
 * This entity implements the many-to-many relationship:
 * - One owner can access multiple venues.
 * - One venue can be accessed by multiple owners.
 *
 * ADMIN will create and manage these assignments.
 * The mapping is stored separately instead of modifying
 * the existing User and Venue ownership relationships.
 */
@Entity
@Table(
        name = "owner_venue_access",

        // Prevents the same owner from being assigned to
        // the same venue more than once.
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_owner_venue_access",
                        columnNames = {"owner_id", "venue_id"}
                )
        },

        // These indexes improve lookups when retrieving
        // venues assigned to an owner or owners assigned to a venue.
        indexes = {
                @Index(
                        name = "idx_owner_venue_access_owner",
                        columnList = "owner_id"
                ),
                @Index(
                        name = "idx_owner_venue_access_venue",
                        columnList = "venue_id"
                )
        }
)
public class OwnerVenueAccess {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The owner receiving permission to access the venue.
    // LAZY avoids loading the complete User entity unnecessarily.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // The venue to which access is being granted.
    // LAZY avoids loading the complete Venue entity unnecessarily.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "venue_id", nullable = false)
    private Venue venue;

    // Records when ADMIN assigned this venue to the owner.
    // This timestamp should not change after the assignment is created.
    @Column(name = "assigned_at", nullable = false, updatable = false)
    private LocalDateTime assignedAt;

    // Default constructor required by JPA.
    public OwnerVenueAccess() {
    }

    public Long getId() {
        return id;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public Venue getVenue() {
        return venue;
    }

    public void setVenue(Venue venue) {
        this.venue = venue;
    }

    public LocalDateTime getAssignedAt() {
        return assignedAt;
    }

    // Automatically records the assignment creation time.
    @PrePersist
    protected void onCreate() {
        this.assignedAt = LocalDateTime.now();
    }
}
