package com.fixa.controller;

import com.fixa.dto.FournisseurPublicDto;
import com.fixa.dto.ServiceDto;
import com.fixa.entity.Fournisseur;
import com.fixa.repository.AvisRepository;
import com.fixa.repository.FournisseurRepository;
import com.fixa.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/fournisseurs")
@RequiredArgsConstructor
public class FournisseurController {

    private final FournisseurRepository fournisseurRepo;
    private final ServiceRepository serviceRepo;
    private final AvisRepository avisRepo;

    @GetMapping("/{id}")
    public FournisseurPublicDto one(@PathVariable Long id) {
        Fournisseur f = fournisseurRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fournisseur introuvable"));
        var services = serviceRepo.findAll().stream()
                .filter(s -> s.getFournisseur() != null && id.equals(s.getFournisseur().getId()))
                .map(s -> ServiceDto.from(s, avisRepo.averageByServiceId(s.getId()),
                        avisRepo.countByServiceId(s.getId())))
                .toList();
        return new FournisseurPublicDto(f.getId(), f.getNom(), f.getDomaine(), f.getZone(),
                avisRepo.averageByFournisseurId(id), avisRepo.countByFournisseurId(id), services);
    }
}
