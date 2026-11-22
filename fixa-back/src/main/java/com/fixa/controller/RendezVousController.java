package com.fixa.controller;

import com.fixa.entity.*;
import com.fixa.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/rendezvous")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class RendezVousController {
    public record ReservationRequest(Long serviceId, LocalDateTime date) {}

    private final RendezVousRepository rdvRepo;
    private final ServiceRepository serviceRepo;
    private final ClientRepository clientRepo;

    @PostMapping
    public RendezVous reserver(@RequestBody ReservationRequest r, @AuthenticationPrincipal Utilisateur u) {
        Client client = clientRepo.findById(u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Client introuvable"));
        RendezVous rdv = new RendezVous();
        rdv.setClient(client);
        rdv.setService(serviceRepo.findById(r.serviceId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service introuvable")));
        rdv.setDate(r.date());
        return rdvRepo.save(rdv);
    }

    @GetMapping("/me")
    public List<RendezVous> mesDemandes(@AuthenticationPrincipal Utilisateur u) {
        return rdvRepo.findByClientIdOrderByDateDesc(u.getId());
    }

    @PutMapping("/{id}/annuler")
    public RendezVous annuler(@PathVariable Long id, @AuthenticationPrincipal Utilisateur u) {
        RendezVous rdv = rdvRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!rdv.getClient().getId().equals(u.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (rdv.getStatut() != Statut.EN_ATTENTE && rdv.getStatut() != Statut.ACCEPTEE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Annulation impossible");
        rdv.setStatut(Statut.ANNULEE);
        return rdvRepo.save(rdv);
    }
}