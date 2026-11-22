package com.fixa.repository;

import com.fixa.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service, Long> {

    @Query("""
        SELECT s FROM Service s
        WHERE (cast(:cat as string) IS NULL OR s.categorie = :cat)
          AND (cast(:zone as string) IS NULL OR s.zone = :zone)
          AND (cast(:q as string) IS NULL OR LOWER(s.titre) LIKE LOWER(CONCAT('%', cast(:q as string), '%')))
    """)
    List<Service> search(@Param("cat") String cat,
                         @Param("zone") String zone,
                         @Param("q") String q);
}