package com.fixa.seed;

import com.fixa.entity.Avis;
import com.fixa.entity.Categorie;
import com.fixa.entity.Client;
import com.fixa.entity.Fournisseur;
import com.fixa.entity.Gouvernorat;
import com.fixa.entity.RendezVous;
import com.fixa.entity.Role;
import com.fixa.entity.Service;
import com.fixa.entity.Statut;
import com.fixa.entity.Utilisateur;
import com.fixa.repository.AvisRepository;
import com.fixa.repository.CategorieRepository;
import com.fixa.repository.ClientRepository;
import com.fixa.repository.FournisseurRepository;
import com.fixa.repository.RendezVousRepository;
import com.fixa.repository.ServiceRepository;
import com.fixa.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Slf4j
@Component
@ConditionalOnProperty(name = "fixa.seed.full-coverage", havingValue = "true")
@RequiredArgsConstructor
public class FullCoverageSeeder implements CommandLineRunner {

    private static final String DEMO_PASSWORD = "password";

    private static final List<DemoProvider> DEMO_PROVIDERS = List.of(
            new DemoProvider("Fixa Nord", "nord@demo.fixa.tn", "+216 71 000 111",
                    "Multi-services", "Ariana", "Nord"),
            new DemoProvider("Fixa Centre", "centre@demo.fixa.tn", "+216 72 000 222",
                    "Multi-services", "Sousse", "Centre"),
            new DemoProvider("Fixa Sud", "sud@demo.fixa.tn", "+216 73 000 333",
                    "Multi-services", "Sfax", "Sud"));

    private static final Map<String, Integer> PRIX = Map.ofEntries(
            Map.entry("Plomberie", 90),
            Map.entry("Électricité", 85),
            Map.entry("Ménage", 45),
            Map.entry("Coiffure", 40),
            Map.entry("Climatisation & Chauffage", 180),
            Map.entry("Peinture & Décoration", 150),
            Map.entry("Menuiserie", 160),
            Map.entry("Serrurerie", 100),
            Map.entry("Maçonnerie & Carrelage", 170),
            Map.entry("Jardinage & Espaces verts", 70),
            Map.entry("Déménagement & Transport", 190),
            Map.entry("Réparation électroménager", 95),
            Map.entry("Informatique & Dépannage PC", 75),
            Map.entry("Réparation téléphone", 65),
            Map.entry("Mécanique auto", 175),
            Map.entry("Lavage auto", 35),
            Map.entry("Soutien scolaire", 55),
            Map.entry("Cours de langues", 50),
            Map.entry("Garde d'enfants", 60),
            Map.entry("Aide aux personnes âgées", 65),
            Map.entry("Maquillage & Beauté", 55),
            Map.entry("Massage & Bien-être", 80),
            Map.entry("Photographie & Vidéo", 140),
            Map.entry("Traiteur & Pâtisserie", 160),
            Map.entry("Animation & Événements", 190),
            Map.entry("Nettoyage de vitres", 40),
            Map.entry("Désinsectisation", 75),
            Map.entry("Étanchéité & Toiture", 180),
            Map.entry("Installation caméras & alarmes", 200),
            Map.entry("Couture & Retouches", 45),
            Map.entry("Vétérinaire & Toilettage", 70));

    private final ServiceRepository serviceRepo;
    private final CategorieRepository categorieRepo;
    private final FournisseurRepository fournisseurRepo;
    private final UtilisateurRepository utilisateurRepo;
    private final ClientRepository clientRepo;
    private final RendezVousRepository rendezVousRepo;
    private final AvisRepository avisRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        List<Categorie> categories = categorieRepo.findAll();
        if (categories.isEmpty()) {
            log.warn("Seed couverture ignoré : aucune catégorie référentielle.");
            return;
        }

        Set<String> covered = new HashSet<>();
        for (Service service : serviceRepo.findAll()) {
            if (service.getCategorie() != null && service.getZone() != null) {
                covered.add(key(service.getCategorie(), service.getZone()));
            }
        }

        List<MissingPair> missing = new ArrayList<>();
        for (Categorie categorie : categories) {
            for (Gouvernorat gouvernorat : Gouvernorat.values()) {
                if (!covered.contains(key(categorie.getNom(), gouvernorat.getNom()))) {
                    missing.add(new MissingPair(categorie.getNom(), gouvernorat.getNom()));
                }
            }
        }
        if (missing.isEmpty()) {
            log.info("Seed couverture : tous les couples catégorie/gouvernorat sont déjà couverts.");
            return;
        }

        List<Fournisseur> providers = ensureProviders();
        if (providers.isEmpty()) {
            log.warn("Seed couverture ignoré : aucun professionnel disponible.");
            return;
        }

        Optional<Client> client = clientRepo.findById(200L);
        if (client.isEmpty()) {
            client = clientRepo.findAll().stream().findFirst();
        }

        List<Service> services = new ArrayList<>(missing.size());
        for (int i = 0; i < missing.size(); i++) {
            MissingPair pair = missing.get(i);
            Service service = new Service();
            service.setTitre(pair.categorie() + " à " + pair.gouvernorat());
            service.setDescription(description(pair.categorie(), pair.gouvernorat()));
            service.setCategorie(pair.categorie());
            service.setZone(pair.gouvernorat());
            service.setTarif((double) prix(pair.categorie(), pair.gouvernorat()));
            service.setDisponible(i % 5 != 0);
            service.setFournisseur(providers.get(i % providers.size()));
            services.add(service);
        }
        serviceRepo.saveAll(services);
        log.info("Seed couverture : {} services créés sur {} professionnels.", services.size(), providers.size());

        if (client.isEmpty()) {
            log.warn("Seed couverture : aucun client trouvé, les avis de démonstration sont ignorés.");
            return;
        }
        addReviews(services, client.get());
    }

    private void addReviews(List<Service> services, Client client) {
        List<RendezVous> rendezVousList = new ArrayList<>();
        List<Avis> avisList = new ArrayList<>();
        for (int i = 0; i < services.size(); i++) {
            Service service = services.get(i);
            int nombreAvis = 1 + (i % 3);
            int noteBase = 3 + (i % 3);
            for (int j = 0; j < nombreAvis; j++) {
                RendezVous rendezVous = new RendezVous();
                rendezVous.setService(service);
                rendezVous.setClient(client);
                rendezVous.setStatut(Statut.TERMINEE);
                rendezVous.setDate(LocalDateTime.now().minusDays(20L + (i % 90L)));
                rendezVous.setAdresse("Adresse de démonstration, " + service.getZone());
                rendezVous.setMessage("Prestation de démonstration.");
                rendezVousList.add(rendezVous);

                int note = Math.min(5, noteBase + (j == 0 ? 0 : 1));
                Avis avis = new Avis();
                avis.setRendezVous(rendezVous);
                avis.setClient(client);
                avis.setNote(note);
                avis.setCommentaire(commentaire(note, service.getCategorie()));
                avisList.add(avis);
            }
        }
        rendezVousRepo.saveAll(rendezVousList);
        avisRepo.saveAll(avisList);
        log.info("Seed couverture : {} rendez-vous et {} avis créés.", rendezVousList.size(), avisList.size());
    }

    private List<Fournisseur> ensureProviders() {
        List<Fournisseur> providers = new ArrayList<>(fournisseurRepo.findAll());
        providers.sort(Comparator.comparing(f -> f.getId() == null ? Long.MAX_VALUE : f.getId()));
        String encodedPassword = passwordEncoder.encode(DEMO_PASSWORD);
        for (DemoProvider demo : DEMO_PROVIDERS) {
            Optional<Utilisateur> existing = utilisateurRepo.findByEmail(demo.email());
            if (existing.isPresent()) {
                if (existing.get() instanceof Fournisseur fournisseur
                        && providers.stream().noneMatch(p -> demo.email().equals(p.getEmail()))) {
                    providers.add(fournisseur);
                }
                continue;
            }
            Fournisseur fournisseur = new Fournisseur();
            fournisseur.setNom(demo.nom());
            fournisseur.setEmail(demo.email());
            fournisseur.setTelephone(demo.telephone());
            fournisseur.setMotDePasse(encodedPassword);
            fournisseur.setRole(Role.FOURNISSEUR);
            fournisseur.setDomaine(demo.domaine());
            fournisseur.setZone(demo.zone());
            providers.add(fournisseurRepo.save(fournisseur));
            log.info("Seed couverture : professionnel {} créé (région {}).", demo.nom(), demo.region());
        }
        return providers;
    }

    private static String description(String categorie, String gouvernorat) {
        return "Intervention professionnelle pour " + categorie.toLowerCase(Locale.FRENCH)
                + " à " + gouvernorat + ". Devis clair et prestation soignée.";
    }

    private static int prix(String categorie, String gouvernorat) {
        int delta = (Math.abs(gouvernorat.hashCode()) % 5 - 2) * 5;
        return Math.max(20, Math.min(200, PRIX.getOrDefault(categorie, 80) + delta));
    }

    private static String commentaire(int note, String categorie) {
        return switch (note) {
            case 5 -> "Excellente prestation pour " + categorie.toLowerCase(Locale.FRENCH) + ".";
            case 4 -> "Service satisfaisant, je recommande.";
            default -> "Prestation correcte, échange à améliorer.";
        };
    }

    private static String key(String categorie, String zone) {
        return normalize(categorie) + "|" + normalize(zone);
    }

    private static String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]", "");
    }

    private record MissingPair(String categorie, String gouvernorat) {
    }

    private record DemoProvider(String nom, String email, String telephone,
                                String domaine, String zone, String region) {
    }
}
