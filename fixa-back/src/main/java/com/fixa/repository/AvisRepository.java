package com.fixa.repository;

import com.fixa.entity.Avis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AvisRepository extends JpaRepository<Avis, Long> {

    boolean existsByRendezVousId(Long rendezVousId);

    List<Avis> findByRendezVousServiceId(Long serviceId);
}