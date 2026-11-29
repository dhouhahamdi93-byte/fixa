package com.fixa.dto;

import com.fixa.entity.RendezVous;

import java.time.LocalDateTime;

public record RendezVousDto(Long id, ServiceDto service, LocalDateTime date, String adresse, String message,
                            String statut, boolean noteDonnee) {

    public static RendezVousDto from(RendezVous r, Double noteMoyenne, long nombreAvis, boolean noteDonnee) {
        return new RendezVousDto(r.getId(), ServiceDto.from(r.getService(), noteMoyenne, nombreAvis),
                r.getDate(), r.getAdresse(), r.getMessage(),
                r.getStatut() != null ? r.getStatut().name() : null, noteDonnee);
    }
}
