package com.fixa.controller;

import com.fixa.entity.RendezVous;
import com.fixa.entity.Statut;
import com.fixa.entity.Utilisateur;
import com.fixa.repository.RendezVousRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class NotificationController {

    public record NotifDto(Long rdvId, String message, String statut, LocalDateTime date) {}

    private final RendezVousRepository rdvRepo;

    @GetMapping("/count")
    public long count(@AuthenticationPrincipal Utilisateur u) {
        return rdvRepo.findByClientIdOrderByDateDesc(u.getId()).stream()
                .filter(r -> r.getStatut() != Statut.EN_ATTENTE)
                .count();
    }

    @GetMapping
    public List<NotifDto> mesNotifications(@AuthenticationPrincipal Utilisateur u) {
        return rdvRepo.findByClientIdOrderByDateDesc(u.getId()).stream()
                .filter(r -> r.getStatut() != Statut.EN_ATTENTE)
                .map(r -> new NotifDto(r.getId(), message(r), r.getStatut().name(), r.getDate()))
                .toList();
    }

    private String message(RendezVous r) {
        String titre = r.getService().getTitre();
        return switch (r.getStatut()) {
            case ACCEPTEE -> "Votre demande pour « " + titre + " » a été acceptée.";
            case REFUSEE -> "Votre demande pour « " + titre + " » a été refusée.";
            case ANNULEE -> "Votre demande pour « " + titre + " » a été annulée.";
            case TERMINEE -> "« " + titre + " » est terminé. Pensez à laisser un avis !";
            default -> "";
        };
    }
}