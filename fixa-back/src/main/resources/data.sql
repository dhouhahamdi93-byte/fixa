INSERT INTO utilisateur (id, nom, email, mot_de_passe, role)
VALUES (100, 'Ali Plombier', 'ali@f.tn', 'x', 'FOURNISSEUR')
    ON CONFLICT (id) DO NOTHING;

INSERT INTO fournisseur (id, domaine, zone)
VALUES (100, 'Plomberie', 'Mahdia')
    ON CONFLICT (id) DO NOTHING;

INSERT INTO services (id, titre, description, categorie, zone, tarif, fournisseur_id) VALUES
                                                                                          (1, 'Réparation fuite', 'Intervention rapide à domicile', 'Plomberie', 'Mahdia', 50, 100),
                                                                                          (2, 'Coupe + brushing', 'Salon à domicile', 'Coiffure', 'Monastir', 30, 100),
                                                                                          (3, 'Installation prise', 'Électricien diplômé', 'Électricité', 'Mahdia', 40, 100)
    ON CONFLICT (id) DO NOTHING;