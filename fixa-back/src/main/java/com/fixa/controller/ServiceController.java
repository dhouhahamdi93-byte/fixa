package com.fixa.controller;

import com.fixa.dto.AvisResponse;
import com.fixa.dto.PageDto;
import com.fixa.dto.ServiceDto;
import com.fixa.entity.Service;
import com.fixa.repository.AvisRepository;
import com.fixa.repository.CategorieRepository;
import com.fixa.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeSet;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceRepository serviceRepo;
    private final AvisRepository avisRepo;
    private final CategorieRepository categorieRepo;

    @GetMapping
    public PageDto<ServiceDto> search(@RequestParam(required = false) String categorie,
                                      @RequestParam(required = false) String zone,
                                      @RequestParam(required = false) String q,
                                      @RequestParam(required = false) Boolean disponible,
                                      @RequestParam(required = false) Double noteMin,
                                      @RequestParam(defaultValue = "pertinence") String sort,
                                      @RequestParam(defaultValue = "0") int page,
                                      @RequestParam(defaultValue = "12") int size) {
        // Une seule requete pour toutes les notes au lieu de deux par service (N+1).
        Map<Long, Stats> stats = avisRepo.statsByService().stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).longValue(),
                        row -> new Stats(((Number) row[1]).doubleValue(), ((Number) row[2]).longValue())));

        List<ServiceDto> results = serviceRepo.advancedSearch(blank(categorie), blank(zone), blank(q), disponible)
                .stream()
                .map(service -> dto(service, stats.get(service.getId())))
                .filter(d -> noteMin == null || noteMin <= 0 || (d.noteMoyenne() != null && d.noteMoyenne() >= noteMin))
                .sorted(comparator(sort))
                .toList();

        int safePage = Math.max(page, 0);
        int safeSize = size <= 0 ? 12 : Math.min(size, 48);
        int from = Math.min(safePage * safeSize, results.size());
        int to = Math.min(from + safeSize, results.size());
        List<ServiceDto> content = results.subList(from, to);
        return new PageDto<>(content, safePage, safeSize, results.size(),
                (int) Math.ceil((double) results.size() / safeSize));
    }

    @GetMapping("/categories")
    public List<String> categories() {
        TreeSet<String> categories = new TreeSet<>(frenchOrder());
        categorieRepo.findAll().forEach(categorie -> categories.add(categorie.getNom()));
        categories.addAll(serviceRepo.findDistinctCategories());
        return new ArrayList<>(categories);
    }

    @GetMapping("/{id}")
    public ServiceDto one(@PathVariable Long id) {
        return dto(serviceRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service introuvable")));
    }

    @GetMapping("/{id}/avis")
    public List<AvisResponse> avis(@PathVariable Long id) {
        return avisRepo.findByRendezVousServiceId(id).stream()
                .map(a -> new AvisResponse(a.getId(), a.getNote() != null ? a.getNote() : 0,
                        a.getCommentaire(), a.getClient() != null ? a.getClient().getNom() : ""))
                .toList();
    }

    private Comparator<ServiceDto> comparator(String sort) {
        return switch (sort == null ? "" : sort) {
            case "note" -> Comparator.comparing(ServiceDto::noteMoyenne,
                    Comparator.nullsLast(Comparator.reverseOrder()));
            case "prix" -> Comparator.comparing(ServiceDto::tarif,
                    Comparator.nullsLast(Comparator.naturalOrder()));
            default -> (left, right) -> 0;
        };
    }

    private ServiceDto dto(Service service) {
        return ServiceDto.from(service, avisRepo.averageByServiceId(service.getId()),
                avisRepo.countByServiceId(service.getId()));
    }

    private static ServiceDto dto(Service service, Stats stats) {
        return ServiceDto.from(service, stats == null ? null : stats.noteMoyenne(),
                stats == null ? 0 : stats.nombreAvis());
    }

    private record Stats(double noteMoyenne, long nombreAvis) {
    }

    private String blank(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private static Comparator<String> frenchOrder() {
        Collator collator = Collator.getInstance(Locale.FRENCH);
        collator.setStrength(Collator.SECONDARY);
        return (left, right) -> collator.compare(left, right);
    }
}
