package com.fixa.controller;

import com.fixa.dto.SignalementDto;
import com.fixa.entity.Signalement;
import com.fixa.entity.StatutSignalement;
import com.fixa.entity.Utilisateur;
import com.fixa.repository.SignalementRepository;
import com.fixa.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/signalements")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class SignalementController {

    public record SignalementRequest(@NotBlank @Size(max = 100) String motif,
                                     @NotBlank @Size(max = 2000) String description,
                                     @NotBlank @Size(max = 40) String cibleType,
                                     @NotNull Long cibleId) {}

    private final SignalementRepository signalementRepo;
    private final UtilisateurRepository utilisateurRepo;

    @PostMapping
    public SignalementDto signaler(@Valid @RequestBody SignalementRequest r,
                                   @AuthenticationPrincipal Utilisateur principal) {
        Utilisateur auteur = utilisateurRepo.findById(principal.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Utilisateur introuvable"));
        Signalement s = new Signalement();
        s.setMotif(r.motif());
        s.setDescription(r.description());
        s.setCibleType(r.cibleType());
        s.setCibleId(r.cibleId());
        s.setAuteur(auteur);
        s.setDate(LocalDateTime.now());
        s.setStatut(StatutSignalement.EN_ATTENTE);
        return SignalementDto.from(signalementRepo.save(s));
    }

    @GetMapping("/me")
    public List<SignalementDto> mesSignalements(@AuthenticationPrincipal Utilisateur principal) {
        return signalementRepo.findByAuteurIdOrderByDateDesc(principal.getId()).stream()
                .map(SignalementDto::from)
                .toList();
    }
}
