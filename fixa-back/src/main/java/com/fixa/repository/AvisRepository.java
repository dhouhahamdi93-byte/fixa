package com.fixa.repository;

import com.fixa.entity.Avis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AvisRepository extends JpaRepository<Avis, Long> {

    boolean existsByRendezVousId(Long rendezVousId);

    List<Avis> findByRendezVousServiceId(Long serviceId);

    @Query("select avg(a.note) from Avis a where a.rendezVous.service.id = :serviceId")
    Double averageByServiceId(@Param("serviceId") Long serviceId);

    @Query("select count(a) from Avis a where a.rendezVous.service.id = :serviceId")
    long countByServiceId(@Param("serviceId") Long serviceId);

    @Query("select a.rendezVous.service.id, avg(a.note), count(a) from Avis a group by a.rendezVous.service.id")
    List<Object[]> statsByService();

    @Query("select avg(a.note) from Avis a where a.rendezVous.service.fournisseur.id = :fournisseurId")
    Double averageByFournisseurId(@Param("fournisseurId") Long fournisseurId);

    @Query("select count(a) from Avis a where a.rendezVous.service.fournisseur.id = :fournisseurId")
    long countByFournisseurId(@Param("fournisseurId") Long fournisseurId);
}