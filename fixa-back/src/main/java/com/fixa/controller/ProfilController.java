package com.fixa.controller;

import com.fixa.entity.Utilisateur;
import com.fixa.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profil")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class ProfilController {

    public record ProfilRequest(@NotBlank String nom, String telephone) {}
    public record ProfilDto(Long id, String nom, String email, String telephone, String adresse) {}

    private final UtilisateurRepository repo;

    private Utilisateur load(Utilisateur u) {
        return repo.findById(u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private ProfilDto dto(Utilisateur u) {
        String adresse = (u instanceof com.fixa.entity.Client c) ? c.getAdresse() : null;
        return new ProfilDto(u.getId(), u.getNom(), u.getEmail(), u.getTelephone(), adresse);
    }

    @GetMapping("/me")
    public ProfilDto me(@AuthenticationPrincipal Utilisateur u) {
        return dto(load(u));
    }

    @PutMapping("/me")
    public ProfilDto update(@Valid @RequestBody ProfilRequest r, @AuthenticationPrincipal Utilisateur u) {
        Utilisateur user = load(u);
        user.setNom(r.nom());
        user.setTelephone(r.telephone());
        return dto(repo.save(user));
    }
}