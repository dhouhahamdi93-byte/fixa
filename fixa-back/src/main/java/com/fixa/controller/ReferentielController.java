package com.fixa.controller;

import com.fixa.dto.CategorieDto;
import com.fixa.entity.Gouvernorat;
import com.fixa.repository.CategorieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.text.Collator;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@RestController
@RequiredArgsConstructor
public class ReferentielController {

    private final CategorieRepository categorieRepo;

    @GetMapping("/api/locations")
    public List<String> locations() {
        return Arrays.stream(Gouvernorat.values())
                .map(Gouvernorat::getNom)
                .sorted(frenchOrder())
                .toList();
    }

    @GetMapping("/api/categories")
    public List<CategorieDto> categories() {
        return categorieRepo.findAll().stream()
                .map(CategorieDto::from)
                .sorted(Comparator.comparing(CategorieDto::nom, frenchOrder()))
                .toList();
    }

    private static Comparator<String> frenchOrder() {
        Collator collator = Collator.getInstance(Locale.FRENCH);
        collator.setStrength(Collator.SECONDARY);
        return (left, right) -> collator.compare(left, right);
    }
}
