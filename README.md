# Fixa : partie Client

Plateforme de mise en relation clients / fournisseurs de services (Spring Boot + Angular + PostgreSQL).

## Lancer le backend
cd fixa-back
mvn spring-boot:run   (API sur http://localhost:8080/api)
Configurer src/main/resources/application.properties (url, port et mot de passe PostgreSQL, base "fixa").

## Lancer le frontend
cd fixa-front
npm install
ng serve --proxy-config proxy.conf.json   (http://localhost:4200)

## Fonctionnalites client
Services et recherche, inscription/connexion (JWT), reservation, suivi et annulation, avis, chatbot, profil, notifications, splash.

## Compte de test
rayan@t.tn / 123456
