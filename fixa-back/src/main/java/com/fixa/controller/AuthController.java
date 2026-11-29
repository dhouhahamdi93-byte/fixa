package com.fixa.controller;

import com.fixa.entity.*;
import com.fixa.repository.UtilisateurRepository;
import com.fixa.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    public record RegisterRequest(@NotBlank String nom, @Email @NotBlank String email,
                                  @NotBlank String telephone, @NotBlank @Size(min = 6) String password,
                                  @NotBlank String adresse) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, String role, String nom) {}

    private final UtilisateurRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest r) {
        if (repo.existsByEmail(r.email()))
            return ResponseEntity.status(409).body(Map.of("message", "Email déjà utilisé"));
        Client c = new Client();
        c.setNom(r.nom());
        c.setEmail(r.email());
        c.setTelephone(r.telephone());
        c.setAdresse(r.adresse());
        c.setMotDePasse(encoder.encode(r.password()));
        c.setRole(Role.CLIENT);
        repo.save(c);
        return ResponseEntity.ok(new AuthResponse(jwt.generate(c), "CLIENT", c.getNom()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest r) {
        var u = repo.findByEmail(r.email()).orElse(null);
        if (u == null || !encoder.matches(r.password(), u.getMotDePasse()))
            return ResponseEntity.status(401).body(Map.of("message", "Email ou mot de passe incorrect"));
        return ResponseEntity.ok(new AuthResponse(jwt.generate(u), u.getRole().name(), u.getNom()));
    }
}