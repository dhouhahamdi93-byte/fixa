INSERT INTO utilisateur (id, nom, email, mot_de_passe, role)
VALUES (100, 'Ali Plombier', 'ali@f.tn', 'x', 'FOURNISSEUR'),
       (101, 'Salon Bella', 'bella@f.tn', 'x', 'FOURNISSEUR'),
       (102, 'Karim Électricien', 'karim@f.tn', 'x', 'FOURNISSEUR'),
       (200, 'Client Démo', 'demo-client@fixa.tn', '$2a$10$z.jCGVNCQuL0bp4Scli6d.BZr5wct/tV93BQBZQIRVqu1Cp9WTNSm', 'CLIENT')
    ON CONFLICT (id) DO NOTHING;

INSERT INTO client (id, adresse)
VALUES (200, '10 rue de la République, Mahdia')
    ON CONFLICT (id) DO NOTHING;

INSERT INTO fournisseur (id, domaine, zone)
VALUES (100, 'Plomberie', 'Tunis'),
       (101, 'Coiffure', 'Sousse'),
       (102, 'Électricité', 'Sfax')
    ON CONFLICT (id) DO NOTHING;

UPDATE fournisseur SET zone = 'Tunis' WHERE id = 100;
UPDATE fournisseur SET zone = 'Sousse' WHERE id = 101;
UPDATE fournisseur SET zone = 'Sfax' WHERE id = 102;

INSERT INTO categorie (slug, nom, icone) VALUES
    ('plomberie', 'Plomberie', '🔧'),
    ('electricite', 'Électricité', '⚡'),
    ('menage', 'Ménage', '🧹'),
    ('coiffure', 'Coiffure', '💇'),
    ('climatisation-chauffage', 'Climatisation & Chauffage', '❄️'),
    ('peinture-decoration', 'Peinture & Décoration', '🎨'),
    ('menuiserie', 'Menuiserie', '🪚'),
    ('serrurerie', 'Serrurerie', '🔐'),
    ('maconnerie-carrelage', 'Maçonnerie & Carrelage', '🧱'),
    ('jardinage-espaces-verts', 'Jardinage & Espaces verts', '🌿'),
    ('demenagement-transport', 'Déménagement & Transport', '🚚'),
    ('reparation-electromenager', 'Réparation électroménager', '🔌'),
    ('informatique-depannage-pc', 'Informatique & Dépannage PC', '💻'),
    ('reparation-telephone', 'Réparation téléphone', '📱'),
    ('mecanique-auto', 'Mécanique auto', '🔧'),
    ('lavage-auto', 'Lavage auto', '🚿'),
    ('soutien-scolaire', 'Soutien scolaire', '📚'),
    ('cours-de-langues', 'Cours de langues', '🌍'),
    ('garde-denfants', 'Garde d''enfants', '🧸'),
    ('aide-personnes-agees', 'Aide aux personnes âgées', '🤝'),
    ('maquillage-beaute', 'Maquillage & Beauté', '💄'),
    ('massage-bien-etre', 'Massage & Bien-être', '💆'),
    ('photographie-video', 'Photographie & Vidéo', '📷'),
    ('traiteur-patisserie', 'Traiteur & Pâtisserie', '🍰'),
    ('animation-evenements', 'Animation & Événements', '🎉'),
    ('nettoyage-vitres', 'Nettoyage de vitres', '🪟'),
    ('desinsectisation', 'Désinsectisation', '🐜'),
    ('etancheite-toiture', 'Étanchéité & Toiture', '🏠'),
    ('installation-cameras-alarmes', 'Installation caméras & alarmes', '📹'),
    ('couture-retouches', 'Couture & Retouches', '🧵'),
    ('veterinaire-toilettage', 'Vétérinaire & Toilettage', '🐾')
    ON CONFLICT (slug) DO NOTHING;

INSERT INTO services (id, titre, description, categorie, zone, tarif, disponible, fournisseur_id) VALUES
    (1, 'Réparation fuite', 'Intervention rapide à domicile', 'Plomberie', 'Mahdia', 50, true, 100),
    (2, 'Coupe + brushing', 'Salon à domicile', 'Coiffure', 'Tunis', 30, true, 101),
    (3, 'Installation prise', 'Électricien diplômé', 'Électricité', 'Sfax', 40, true, 102),
    (4, 'Dépannage chauffe-eau', 'Réparation et remplacement', 'Plomberie', 'Sousse', 75, true, 100),
    (5, 'Coloration', 'Coloration professionnelle', 'Coiffure', 'Nabeul', 45, false, 101),
    (6, 'Mise aux normes', 'Tableau électrique', 'Électricité', 'Monastir', 120, true, 102),
    (7, 'Nettoyage appartement', 'Ménage complet', 'Ménage', 'Sidi Bouzid', 35, true, 101),
    (8, 'Climatisation réversible', 'Installation et entretien', 'Climatisation & Chauffage', 'Tunis', 350, true, 100),
    (9, 'Peinture intérieure', 'Préparation et finition', 'Peinture & Décoration', 'Sfax', 280, true, 101),
    (10, 'Porte et meuble sur mesure', 'Fabrication à domicile', 'Menuiserie', 'Sousse', 220, true, 100),
    (11, 'Serrure de sécurité', 'Remplacement et dépannage', 'Serrurerie', 'Nabeul', 90, true, 102),
    (12, 'Carrelage salle de bain', 'Maçonnerie et pose', 'Maçonnerie & Carrelage', 'Sidi Bouzid', 190, true, 100),
    (13, 'Entretien du jardin', 'Taille, arrosage et pelouse', 'Jardinage & Espaces verts', 'Sfax', 80, true, 101),
    (14, 'Création d’espace vert', 'Conception et plantation', 'Jardinage & Espaces verts', 'Tunis', 450, true, 102),
    (15, 'Déménagement appartement', 'Transport et manutention', 'Déménagement & Transport', 'Ariana', 260, true, 101),
    (16, 'Réparation lave-linge', 'Diagnostic et pièces', 'Réparation électroménager', 'Gabès', 110, true, 102),
    (17, 'Dépannage PC et virus', 'À domicile ou en atelier', 'Informatique & Dépannage PC', 'Tunis', 70, true, 102),
    (18, 'Réparation écran', 'Changement de vitre et batterie', 'Réparation téléphone', 'Sousse', 85, true, 101),
    (19, 'Révision automobile', 'Vidange et contrôle', 'Mécanique auto', 'Monastir', 150, true, 100),
    (20, 'Lavage auto à domicile', 'Intérieur et extérieur', 'Lavage auto', 'Sfax', 45, true, 100),
    (21, 'Soutien scolaire maths', 'Cours particuliers', 'Soutien scolaire', 'Sidi Bouzid', 60, true, 101)
    ON CONFLICT (id) DO NOTHING;

UPDATE services SET zone = 'Mahdia' WHERE id = 1;
UPDATE services SET zone = 'Tunis' WHERE id = 2;
UPDATE services SET zone = 'Sfax' WHERE id = 3;
UPDATE services SET zone = 'Sousse' WHERE id = 4;
UPDATE services SET zone = 'Nabeul' WHERE id = 5;
UPDATE services SET zone = 'Monastir' WHERE id = 6;
UPDATE services SET zone = 'Sidi Bouzid' WHERE id = 7;

INSERT INTO rendez_vous (id, date, adresse, message, statut, client_id, service_id) VALUES
    (1000, '2026-10-10 09:00:00', '10 rue de la République, Mahdia', 'Fuite au robinet', 'TERMINEE', 200, 1),
    (1001, '2026-10-18 14:30:00', '10 rue de la République, Mahdia', 'Intervention chauffe-eau', 'TERMINEE', 200, 1),
    (1002, '2026-11-05 11:00:00', '10 rue de la République, Mahdia', 'Coupe et brushing', 'TERMINEE', 200, 2),
    (1003, '2026-12-31 10:00:00', '12 avenue de la Plage, Sousse', 'Merci de confirmer le créneau.', 'ACCEPTEE', 200, 4)
    ON CONFLICT (id) DO NOTHING;

INSERT INTO avis (id, note, commentaire, client_id, rendez_vous_id) VALUES
    (1000, 5, 'Intervention rapide et propre, je recommande.', 200, 1000),
    (1001, 4, 'Bon service, tarif clair.', 200, 1001),
    (1002, 5, 'Très bonne coupe, accueil chaleureux.', 200, 1002)
    ON CONFLICT (id) DO NOTHING;

UPDATE services SET disponible = true WHERE disponible IS NULL;

-- Les identifiants inseres explicitement ci-dessus doivent avancer les sequences d'identite,
-- sinon le seeder de couverture entrerait en conflit avec les ids 1..21, 100..200 et 1000..1002.
SELECT setval(pg_get_serial_sequence('utilisateur', 'id'), (SELECT GREATEST(MAX(id), 1) FROM utilisateur));
SELECT setval(pg_get_serial_sequence('services', 'id'), (SELECT GREATEST(MAX(id), 1) FROM services));
SELECT setval(pg_get_serial_sequence('rendez_vous', 'id'), (SELECT GREATEST(MAX(id), 1) FROM rendez_vous));
SELECT setval(pg_get_serial_sequence('avis', 'id'), (SELECT GREATEST(MAX(id), 1) FROM avis));
