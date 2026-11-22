package com.fixa.controller;

import com.fixa.entity.Service;
import com.fixa.repository.AvisRepository;
import com.fixa.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceController {

    public record AvisDto(Long id, int note, String commentaire, String clientNom) {}

    private final ServiceRepository serviceRepo;
    private final AvisRepository avisRepo;

    @GetMapping
    public List<Service> search(@RequestParam(required = false) String categorie,
                                @RequestParam(required = false) String zone,
                                @RequestParam(required = false) String q) {
        return serviceRepo.search(blank(categorie), blank(zone), blank(q));
    }

    @GetMapping("/{id}")
    public Service one(@PathVariable Long id) {
        return serviceRepo.findById(id).orElseThrow();
    }

    @GetMapping("/{id}/avis")
    public List<AvisDto> avis(@PathVariable Long id) {
        return avisRepo.findByRendezVousServiceId(id).stream()
                .map(a -> new AvisDto(a.getId(), a.getNote(), a.getCommentaire(),
                        a.getClient() != null ? a.getClient().getNom() : ""))
                .toList();
    }

    private String blank(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }
}