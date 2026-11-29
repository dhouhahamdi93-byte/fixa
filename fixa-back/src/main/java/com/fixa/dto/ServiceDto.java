package com.fixa.dto;

import com.fixa.entity.Service;

public record ServiceDto(Long id, String titre, String description, String categorie, String zone,
                         Double tarif, Double noteMoyenne, long nombreAvis, boolean disponible,
                         FournisseurDto fournisseur) {

    public static ServiceDto from(Service s, Double noteMoyenne, long nombreAvis) {
        return new ServiceDto(s.getId(), s.getTitre(), s.getDescription(), s.getCategorie(), s.getZone(),
                s.getTarif(), noteMoyenne, nombreAvis, s.getDisponible() == null || s.getDisponible(),
                FournisseurDto.from(s.getFournisseur()));
    }
}
