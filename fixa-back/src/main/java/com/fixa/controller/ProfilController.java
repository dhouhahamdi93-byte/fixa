package com.fixa.controller;

import com.fixa.entity.Client;
import com.fixa.entity.Utilisateur;
import com.fixa.repository.UtilisateurRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profil")
public class ProfilController {

    private final UtilisateurRepository utilisateurRepository;

    public ProfilController(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    public record ProfilRequest(
            String nom,
            String telephone,
            String adresse
    ) {}

    @GetMapping
    public ResponseEntity<?> getProfil(Authentication authentication) {

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(authentication.getName())
                .orElseThrow();

        if (!(utilisateur instanceof Client client)) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(Map.of(
                "id", client.getId(),
                "nom", client.getNom() == null ? "" : client.getNom(),
                "email", client.getEmail(),
                "telephone", client.getTelephone() == null ? "" : client.getTelephone(),
                "adresse", client.getAdresse() == null ? "" : client.getAdresse(),
                "role", client.getRole().name()
        ));
    }

    @PutMapping
    public ResponseEntity<?> modifierProfil(
            @RequestBody ProfilRequest request,
            Authentication authentication) {

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(authentication.getName())
                .orElseThrow();

        if (!(utilisateur instanceof Client client)) {
            return ResponseEntity.status(403).build();
        }

        if (request.nom() != null && !request.nom().isBlank()) {
            client.setNom(request.nom());
        }

        if (request.telephone() != null) {
            client.setTelephone(request.telephone());
        }

        if (request.adresse() != null) {
            client.setAdresse(request.adresse());
        }

        utilisateurRepository.save(client);

        return ResponseEntity.ok(Map.of(
                "message", "Profil modifié avec succès"
        ));
    }
}