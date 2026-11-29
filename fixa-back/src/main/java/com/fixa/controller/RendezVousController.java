package com.fixa.controller;

import com.fixa.dto.RendezVousDto;
import com.fixa.entity.*;
import com.fixa.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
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
@RequestMapping("/api/rendezvous")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class RendezVousController {

    public record ReservationRequest(@NotNull Long serviceId, @NotNull @Future LocalDateTime date,
                                     @NotBlank @Size(max = 500) String adresse,
                                     @Size(max = 1000) String message) {}

    private final RendezVousRepository rdvRepo;
    private final ServiceRepository serviceRepo;
    private final ClientRepository clientRepo;
    private final AvisRepository avisRepo;

    @PostMapping
    public RendezVousDto reserver(@Valid @RequestBody ReservationRequest r, @AuthenticationPrincipal Utilisateur u) {
        Client client = clientRepo.findById(u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Client introuvable"));
        if (r.date() != null && r.date().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date du rendez-vous doit être future");
        }
        RendezVous rdv = new RendezVous();
        rdv.setClient(client);
        rdv.setService(serviceRepo.findById(r.serviceId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service introuvable")));
        rdv.setDate(r.date());
        rdv.setAdresse(r.adresse());
        rdv.setMessage(r.message());
        return dto(rdvRepo.save(rdv));
    }

    @GetMapping("/me")
    public List<RendezVousDto> mesDemandes(@AuthenticationPrincipal Utilisateur u) {
        return rdvRepo.findByClientIdOrderByDateDesc(u.getId()).stream().map(this::dto).toList();
    }

    @GetMapping("/{id}")
    public RendezVousDto detail(@PathVariable Long id, @AuthenticationPrincipal Utilisateur u) {
        return dto(owned(id, u));
    }

    @PutMapping("/{id}/annuler")
    public RendezVousDto annuler(@PathVariable Long id, @AuthenticationPrincipal Utilisateur u) {
        RendezVous rdv = owned(id, u);
        if (rdv.getStatut() != Statut.EN_ATTENTE && rdv.getStatut() != Statut.ACCEPTEE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Annulation impossible");
        if (rdv.getDate() != null && rdv.getDate().isBefore(LocalDateTime.now().plusHours(24)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Annulation impossible à moins de 24 h du rendez-vous.");
        rdv.setStatut(Statut.ANNULEE);
        return dto(rdvRepo.save(rdv));
    }

    private RendezVous owned(Long id, Utilisateur u) {
        RendezVous rdv = rdvRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demande introuvable"));
        if (!rdv.getClient().getId().equals(u.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé");
        return rdv;
    }

    private RendezVousDto dto(RendezVous rdv) {
        Long serviceId = rdv.getService() != null ? rdv.getService().getId() : null;
        return RendezVousDto.from(rdv, serviceId != null ? avisRepo.averageByServiceId(serviceId) : null,
                serviceId != null ? avisRepo.countByServiceId(serviceId) : 0,
                avisRepo.existsByRendezVousId(rdv.getId()));
    }
}
