package com.fixa.controller;

import com.fixa.dto.AvisResponse;
import com.fixa.entity.*;
import com.fixa.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/avis")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class AvisController {

    public record AvisRequest(@NotNull Long rendezVousId, @Min(1) @Max(5) int note,
                              @Size(max = 1000) String commentaire) {}

    private final RendezVousRepository rdvRepo;
    private final AvisRepository avisRepo;
    private final ClientRepository clientRepo;

    @PostMapping
    public AvisResponse noter(@Valid @RequestBody AvisRequest r, @AuthenticationPrincipal Utilisateur u) {
        Client client = clientRepo.findById(u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Client introuvable"));
        RendezVous rdv = rdvRepo.findById(r.rendezVousId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "RDV introuvable"));
        if (rdv.getStatut() != Statut.TERMINEE || !rdv.getClient().getId().equals(client.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Avis impossible");
        if (avisRepo.existsByRendezVousId(rdv.getId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Déjà noté");
        Avis a = new Avis();
        a.setNote(r.note());
        a.setCommentaire(r.commentaire());
        a.setClient(client);
        a.setRendezVous(rdv);
        Avis saved = avisRepo.save(a);
        return new AvisResponse(saved.getId(), saved.getNote(), saved.getCommentaire(), client.getNom());
    }
}
