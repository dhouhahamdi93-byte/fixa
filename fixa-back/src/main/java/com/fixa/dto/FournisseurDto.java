package com.fixa.dto;

import com.fixa.entity.Fournisseur;

public record FournisseurDto(Long id, String nom, String domaine, String zone) {

    public static FournisseurDto from(Fournisseur f) {
        if (f == null) {
            return null;
        }
        return new FournisseurDto(f.getId(), f.getNom(), f.getDomaine(), f.getZone());
    }
}
