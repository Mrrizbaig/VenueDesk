
package com.springproject.EventManagement.Venue.repository;

import com.springproject.EventManagement.Venue.entity.OwnerVenueAccess;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OwnerVenueAccessRepository
        extends JpaRepository<OwnerVenueAccess, Long> {

    // Retrieve all venue-access assignments belonging to an owner.
    // Used to determine which venues the authenticated owner can access.
    List<OwnerVenueAccess> findByOwnerId(Long ownerId);

    // Retrieve all owners who have been granted access to a particular venue.
    // Useful for ADMIN when reviewing venue access assignments.
    List<OwnerVenueAccess> findByVenueId(Long venueId);

    // Check whether a particular owner has access to a particular venue.
    // This is the key permission check used by the booking service.
    boolean existsByOwnerIdAndVenueId(Long ownerId, Long venueId);

    // Find a specific assignment so ADMIN can revoke it later.
    Optional<OwnerVenueAccess> findByOwnerIdAndVenueId(
            Long ownerId,
            Long venueId
    );

    // Retrieve all venue IDs assigned to an owner.
    // A projection query avoids loading complete User and Venue entities.
    @org.springframework.data.jpa.repository.Query("""
            SELECT ova.venue.id
            FROM OwnerVenueAccess ova
            WHERE ova.owner.id = :ownerId
            """)
    List<Long> findVenueIdsByOwnerId(
            @org.springframework.data.repository.query.Param("ownerId")
            Long ownerId
    );
}
