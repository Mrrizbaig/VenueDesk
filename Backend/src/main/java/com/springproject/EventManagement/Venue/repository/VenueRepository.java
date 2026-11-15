package com.springproject.EventManagement.Venue.repository;

import com.springproject.EventManagement.Venue.entity.Venue;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VenueRepository extends JpaRepository<Venue, Long> {

    // Retrieve all active venues, ordered alphabetically by name.
    List<Venue> findByActiveTrueOrderByNameAsc();

    // Retrieve active venues belonging to a particular owner.
    List<Venue> findByOwnerIdAndActiveTrueOrderByNameAsc(Long ownerId);

    // Retrieve all venues belonging to a particular owner, including inactive venues.
    List<Venue> findByOwnerIdOrderByNameAsc(Long ownerId);

    // Find a venue using its name, ignoring uppercase/lowercase differences.
    Optional<Venue> findByNameIgnoreCase(String name);

    // Check whether a venue with the given name already exists.
    boolean existsByNameIgnoreCase(String name);
}