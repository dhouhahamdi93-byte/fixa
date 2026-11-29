package com.fixa.repository;

import com.fixa.entity.Signalement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SignalementRepository extends JpaRepository<Signalement, Long> {

    List<Signalement> findByAuteurIdOrderByDateDesc(Long auteurId);
}
