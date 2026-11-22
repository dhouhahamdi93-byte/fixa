import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientApi, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <h1>Services à proximité</h1>
    <form class="card" (ngSubmit)="search()">
      <label for="q">Recherche</label>
      <input id="q" name="q" [(ngModel)]="q" placeholder="Ex. réparation de fuite" />
      <label for="categorie">Catégorie</label>
      <select id="categorie" name="categorie" [(ngModel)]="categorie">
        <option value="">Toutes les catégories</option>
        <option value="Plomberie">Plomberie</option>
        <option value="Coiffure">Coiffure</option>
        <option value="Électricité">Électricité</option>
      </select>
      <label for="zone">Zone</label>
      <input id="zone" name="zone" [(ngModel)]="zone" placeholder="Ville ou quartier" />
      <button type="submit" [disabled]="loading">Rechercher</button>
    </form>
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    @if (!loading && services.length === 0 && !error) {
      <p>Aucun service trouvé.</p>
    }
    @for (service of services; track service.id) {
      <a class="card card-link" [routerLink]="['/services', service.id]">
        <h2>{{ service.titre }}</h2>
        <p>{{ service.categorie }} · {{ service.zone }} · {{ service.tarif }} DT</p>
      </a>
    }
  `,
})
export class Services implements OnInit {
  private readonly api = inject(ClientApi);
  q = '';
  categorie = '';
  zone = '';
  services: ServiceItem[] = [];
  error = '';
  loading = false;

  ngOnInit(): void {
    this.search();
  }

  search(): void {
    this.loading = true;
    this.error = '';
    this.api.services(this.q, this.categorie, this.zone).subscribe({
      next: (services) => (this.services = services),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible de charger les services.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
