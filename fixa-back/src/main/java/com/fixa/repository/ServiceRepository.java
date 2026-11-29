package com.fixa.repository;

import com.fixa.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service, Long>, JpaSpecificationExecutor<Service> {

    default List<Service> search(String cat, String zone, String q) {
        return findAll(ServiceSpecifications.search(cat, zone, q, null));
    }

    default List<Service> advancedSearch(String cat, String zone, String q, Boolean dispo) {
        return findAll(ServiceSpecifications.search(cat, zone, q, dispo));
    }

    @Query("select distinct s.categorie from Service s where s.categorie is not null order by s.categorie")
    List<String> findDistinctCategories();
}
