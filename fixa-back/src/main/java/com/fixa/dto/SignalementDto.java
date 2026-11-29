package com.fixa.dto;

import com.fixa.entity.Signalement;

import java.time.LocalDateTime;

public record SignalementDto(Long id, String motif, String description, String cibleType, Long cibleId,
                             LocalDateTime date, String statut) {

    public static SignalementDto from(Signalement s) {
        return new SignalementDto(s.getId(), s.getMotif(), s.getDescription(), s.getCibleType(), s.getCibleId(),
                s.getDate(), s.getStatut() != null ? s.getStatut().name() : null);
    }
}
