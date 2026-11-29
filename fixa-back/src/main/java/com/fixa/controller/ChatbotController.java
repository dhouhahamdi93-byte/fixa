package com.fixa.controller;

import com.fixa.dto.ServiceDto;
import com.fixa.repository.AvisRepository;
import com.fixa.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    public record Msg(String message) {}
    public record Reply(String reponse, List<ServiceDto> services) {}

    private final ServiceRepository serviceRepo;
    private final AvisRepository avisRepo;

    private static final Map<String, String> MOTS = Map.ofEntries(
            Map.entry("plomb", "Plomberie"), Map.entry("fuite", "Plomberie"),
            Map.entry("chauffe", "Plomberie"), Map.entry("coiff", "Coiffure"),
            Map.entry("cheveux", "Coiffure"), Map.entry("coloration", "Coiffure"),
            Map.entry("electr", "Électricité"), Map.entry("courant", "Électricité"),
            Map.entry("prise", "Électricité"), Map.entry("menage", "Ménage"),
            Map.entry("nettoy", "Ménage"));

    private static final List<String> SUGGESTIONS = List.of(
            "J'ai une fuite d'eau", "Je cherche un coiffeur", "Problème électrique", "Nettoyage à domicile");

    @GetMapping("/suggestions")
    public List<String> suggestions() {
        return SUGGESTIONS;
    }

    @PostMapping("/message")
    public Reply repondre(@RequestBody Msg m) {
        String txt = normalize(m.message() == null ? "" : m.message());
        if (txt.contains("bonjour") || txt.contains("salut"))
            return new Reply("Bonjour ! Quel service cherchez-vous ?", List.of());
        for (var e : MOTS.entrySet())
            if (txt.contains(e.getKey()))
                return new Reply("Voici des services de " + e.getValue() + " :",
                        serviceRepo.search(e.getValue(), null, null).stream()
                                .map(s -> ServiceDto.from(s, avisRepo.averageByServiceId(s.getId()),
                                        avisRepo.countByServiceId(s.getId())))
                                .toList());
        return new Reply("Pouvez-vous préciser (plomberie, coiffure, électricité, ménage...) ?", List.of());
    }

    private String normalize(String value) {
        return Normalizer.normalize(value.toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
    }
}
