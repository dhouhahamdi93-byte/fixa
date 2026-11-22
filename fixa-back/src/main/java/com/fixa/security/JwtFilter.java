package com.fixa.security;

import com.fixa.repository.UtilisateurRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UtilisateurRepository repo;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String h = req.getHeader("Authorization");
        if (h != null && h.startsWith("Bearer ")) {
            try {
                String token = h.substring(7).trim();
                String email = jwt.extractEmail(token);
                System.out.println("JWT OK pour: " + email);
                repo.findByEmail(email).ifPresentOrElse(u -> {
                    var auth = new UsernamePasswordAuthenticationToken(
                            u, null, List.of(new SimpleGrantedAuthority("ROLE_" + u.getRole().name())));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }, () -> System.out.println("JWT: utilisateur introuvable pour " + email));
            } catch (Exception e) {
                System.out.println("JWT ERREUR: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            }
        } else {
            System.out.println("Pas de header Bearer pour " + req.getRequestURI());
        }
        chain.doFilter(req, res);
    }
}