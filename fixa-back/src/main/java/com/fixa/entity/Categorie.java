package com.fixa.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "categorie")
@Getter
@Setter
@NoArgsConstructor
public class Categorie {

    @Id
    @Column(length = 100)
    private String slug;

    @Column(nullable = false, unique = true, length = 100)
    private String nom;

    @Column(length = 16)
    private String icone;

    public Categorie(String slug, String nom, String icone) {
        this.slug = slug;
        this.nom = nom;
        this.icone = icone;
    }
}
