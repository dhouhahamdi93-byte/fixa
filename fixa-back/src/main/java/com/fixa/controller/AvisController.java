package com.fixa.controller;

import com.fixa.entity.*;
import com.fixa.repository.*;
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
    public record AvisRequest(Long rendezVousId, int note, String commentaire) {}

    private final RendezVousRepository rdvRepo;
    private final AvisRepository avisRepo;
    private final ClientRepository clientRepo;

    @PostMapping
    public Avis noter(@RequestBody AvisRequest r, @AuthenticationPrincipal Utilisateur u) {
        Client client = clientRepo.findById(u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Client introuvable"));
        RendezVous rdv = rdvRepo.findById(r.rendezVousId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "RDV introuvable"));
        if (rdv.getStatut() != Statut.TERMINEE || !rdv.getClient().getId().equals(client.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Avis impossible");
        if (avisRepo.existsByRendezVousId(rdv.getId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Déjà noté");
        if (r.note() < 1 || r.note() > 5)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Note entre 1 et 5");
        Avis a = new Avis();
        a.setNote(r.note());
        a.setCommentaire(r.commentaire());
        a.setClient(client);
        a.setRendezVous(rdv);
        return avisRepo.save(a);
    }
}