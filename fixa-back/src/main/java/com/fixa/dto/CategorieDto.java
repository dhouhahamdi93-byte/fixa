package com.fixa.dto;

import com.fixa.entity.Categorie;

public record CategorieDto(String slug, String nom, String icone) {

    public static CategorieDto from(Categorie categorie) {
        return new CategorieDto(categorie.getSlug(), categorie.getNom(), categorie.getIcone());
    }
}
