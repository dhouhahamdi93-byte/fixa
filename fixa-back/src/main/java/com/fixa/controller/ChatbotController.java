package com.fixa.controller;

import com.fixa.entity.Service;
import com.fixa.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    public record Msg(String message) {}
    public record Reply(String reponse, List<Service> services) {}

    private final ServiceRepository serviceRepo;

    private static final Map<String, String> MOTS = Map.of(
            "plomb", "Plomberie", "fuite", "Plomberie",
            "coiff", "Coiffure", "cheveux", "Coiffure",
            "electr", "Électricité", "courant", "Électricité");

    @PostMapping("/message")
    public Reply repondre(@RequestBody Msg m) {
        String txt = m.message() == null ? "" : m.message().toLowerCase();
        if (txt.contains("bonjour") || txt.contains("salut"))
            return new Reply("Bonjour ! Quel service cherchez-vous ?", List.of());
        for (var e : MOTS.entrySet())
            if (txt.contains(e.getKey()))
                return new Reply("Voici des services de " + e.getValue() + " :",
                        serviceRepo.search(e.getValue(), null, null));
        return new Reply("Pouvez-vous préciser (plomberie, coiffure, électricité...) ?", List.of());
    }
}