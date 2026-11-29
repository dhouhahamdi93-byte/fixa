package com.fixa.repository;

import com.fixa.entity.Service;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class ServiceSpecifications {

    private static final String ACCENTS = "àáâãäåçèéêëìíîïñòóôõöùúûüýÿ";
    private static final String SANS_ACCENTS = "aaaaaa" + "c" + "eeee" + "iiii" + "n"
            + "ooooo" + "uuuu" + "yy";
    private static final List<String> SEPARATEURS = List.of(" ", "-", "&", "'", "’", ".", ",", "_");

    private ServiceSpecifications() {
    }

    public static Specification<Service> search(String categorie, String zone, String q, Boolean disponible) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (hasText(categorie)) {
                predicates.add(cb.like(normalized(cb, root.<String>get("categorie")), contains(categorie)));
            }
            if (hasText(zone)) {
                predicates.add(cb.like(normalized(cb, root.<String>get("zone")), contains(zone)));
            }
            if (hasText(q)) {
                Expression<String> description = cb.coalesce(root.<String>get("description"), "");
                predicates.add(cb.or(
                        cb.like(normalized(cb, root.<String>get("titre")), contains(q)),
                        cb.like(normalized(cb, description), contains(q))));
            }
            if (Boolean.TRUE.equals(disponible)) {
                //Historique : un service sans valeur était considéré comme disponible.
                predicates.add(cb.or(cb.isTrue(root.<Boolean>get("disponible")),
                        cb.isNull(root.get("disponible"))));
            } else if (Boolean.FALSE.equals(disponible)) {
                predicates.add(cb.isFalse(root.<Boolean>get("disponible")));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    /**
     * Normalisation SQL (PostgreSQL) : minuscules, suppression des accents puis des séparateurs.
     * Aucun paramètre nullable n'est lié : les prédicats ne sont créés que pour les filtres renseignés.
     */
    private static Expression<String> normalized(CriteriaBuilder cb, Expression<String> source) {
        Expression<String> value = cb.lower(source);
        value = cb.function("translate", String.class, value, cb.literal(ACCENTS), cb.literal(SANS_ACCENTS));
        for (String separateur : SEPARATEURS) {
            value = cb.function("replace", String.class, value, cb.literal(separateur), cb.literal(""));
        }
        return value;
    }

    private static String contains(String value) {
        return "%" + normalize(value) + "%";
    }

    private static String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]", "");
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
