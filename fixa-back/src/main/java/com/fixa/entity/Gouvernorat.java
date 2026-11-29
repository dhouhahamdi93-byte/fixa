package com.fixa.entity;

import lombok.Getter;

@Getter
public enum Gouvernorat {
    ARIANA("Ariana"),
    BEJA("Béja"),
    BEN_AROUS("Ben Arous"),
    BIZERTE("Bizerte"),
    GABES("Gabès"),
    GAFSA("Gafsa"),
    JENDOUBA("Jendouba"),
    KAIROUAN("Kairouan"),
    KASSERINE("Kasserine"),
    KEBILI("Kébili"),
    LE_KEF("Le Kef"),
    MAHDIA("Mahdia"),
    LA_MANOUBA("La Manouba"),
    MEDENINE("Médenine"),
    MONASTIR("Monastir"),
    NABEUL("Nabeul"),
    SFAX("Sfax"),
    SIDI_BOUZID("Sidi Bouzid"),
    SILIANA("Siliana"),
    SOUSSE("Sousse"),
    TATAOUINE("Tataouine"),
    TOZEUR("Tozeur"),
    TUNIS("Tunis"),
    ZAGHOUAN("Zaghouan");

    private final String nom;

    Gouvernorat(String nom) {
        this.nom = nom;
    }
}
