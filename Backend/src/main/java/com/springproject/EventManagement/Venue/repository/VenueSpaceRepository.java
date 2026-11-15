
package com.springproject.EventManagement.Venue.repository;

import com.springproject.EventManagement.Venue.entity.VenueSpace;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface VenueSpaceRepository
        extends JpaRepository<VenueSpace, Long> {

    // Retrieve all spaces belonging to a particular venue.
    List<VenueSpace> findByVenueIdOrderByDisplayOrderAsc(Long venueId);

    // Retrieve only active spaces belonging to a particular venue.
    List<VenueSpace> findByVenueIdAndActiveTrueOrderByDisplayOrderAsc(
            Long venueId
    );

    // Check whether a space name already exists within a venue.
    boolean existsByVenueIdAndNameIgnoreCase(
            Long venueId,
            String name
    );

    // Lock requested venue spaces until the current transaction completes.
    // Ordering by ID provides a consistent order when multiple spaces are locked.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    //this annotation instructs JPA to acquire a database-level write lock when retrieving the requested spaces
    // Manager B cannot simply pass the same availability check while Manager A's transaction is still processing.
    @Query("""
            SELECT space
            FROM VenueSpace space
            WHERE space.id IN :spaceIds
            ORDER BY space.id ASC
            """)
    List<VenueSpace> findAllByIdsForUpdate(
            @Param("spaceIds") Collection<Long> spaceIds
    );
}
