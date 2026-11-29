import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientApi, PageDto, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';
import { Rating } from '../../shared/rating';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink, Rating],
  template: `
    <h1>Trouvez le bon professionnel</h1>
    <p class="page-lead">Recherchez par service, catégorie ou localisation, puis comparez les tarifs et les avis.</p>

    @if (categories.length) {
      <nav class="category-list" [class.expanded]="categoriesExpanded" aria-label="Catégories de services">
        <button type="button" class="chip" [class.active]="!categorie" (click)="chooseCategory('')">
          Toutes
        </button>
        @for (category of categories; track category) {
          <button type="button" class="chip" [class.active]="categorie === category" (click)="chooseCategory(category)">
            @if (categoryIcons[category]) { <span aria-hidden="true">{{ categoryIcons[category] }}</span> }
            {{ category }}
          </button>
        }
        <button
          type="button"
          class="chip see-more"
          [attr.aria-expanded]="categoriesExpanded"
          (click)="categoriesExpanded = !categoriesExpanded"
        >
          {{ categoriesExpanded ? 'Voir moins' : 'Voir plus' }}
        </button>
      </nav>
    }

    <form class="card" (ngSubmit)="search()" aria-label="Rechercher un service">
      <label for="q">Recherche</label>
      <input id="q" name="q" [(ngModel)]="q" placeholder="Ex. réparation de fuite" />
      <div class="filter-grid">
        <div>
          <label for="categorie">Catégorie</label>
          <select id="categorie" name="categorie" [(ngModel)]="categorie">
            <option value="">Toutes les catégories</option>
            @for (category of categories; track category) {
              <option [value]="category">{{ category }}</option>
            }
          </select>
        </div>
        <div>
          <label for="zone">Localisation</label>
          <select id="zone" name="zone" [(ngModel)]="zone">
            <option value="">Toutes les villes</option>
            @for (location of locations; track location) {
              <option [value]="location">{{ location }}</option>
            }
          </select>
        </div>
        <div>
          <label for="noteMin">Note minimum</label>
          <select id="noteMin" name="noteMin" [(ngModel)]="noteMin">
            <option [ngValue]="0">Toutes les notes</option>
            <option [ngValue]="3">3 étoiles et plus</option>
            <option [ngValue]="4">4 étoiles et plus</option>
            <option [ngValue]="4.5">4,5 étoiles et plus</option>
          </select>
        </div>
        <div>
          <label for="sort">Trier par</label>
          <select id="sort" name="sort" [(ngModel)]="sort">
            <option value="pertinence">Pertinence</option>
            <option value="note">Meilleures notes</option>
            <option value="prix">Prix croissant</option>
          </select>
        </div>
      </div>
      <label class="checkbox-line" for="disponible">
        <input id="disponible" class="checkbox" type="checkbox" name="disponible" [(ngModel)]="disponible" />
        Disponibles uniquement
      </label>
      <button type="submit" [disabled]="loading">Rechercher</button>
    </form>

    @if (error) {
      <div class="card error-state" role="alert">
        <p class="error">{{ error }}</p>
        <button type="button" (click)="retry()">Réessayer</button>
      </div>
    }

    @if (loading) {
      <div class="card skeleton" aria-hidden="true"></div>
      <div class="card skeleton skeleton-short" aria-hidden="true"></div>
      <div class="card skeleton" aria-hidden="true"></div>
    } @else if (!error) {
      @if (page.content.length === 0) {
        <div class="card empty-state">
          <p>Aucun service ne correspond à votre recherche.</p>
          <button type="button" (click)="reset()">Effacer les filtres</button>
        </div>
      }
      @for (service of page.content; track service.id) {
        <a class="card card-link service-card" [routerLink]="['/services', service.id]">
          <div class="service-card-head">
            <h2>{{ service.titre }}</h2>
            <span class="badge">{{ service.categorie }}</span>
          </div>
          <p class="muted">{{ service.zone }} · {{ service.fournisseur?.nom || 'Professionnel Fixa' }}</p>
          <p class="service-rating" aria-label="Évaluation">
            @if (service.noteMoyenne != null) {
              <app-rating [value]="service.noteMoyenne" [readonly]="true" />
              {{ service.noteMoyenne | number: '1.1-1' }}/5
              <span class="muted">({{ service.nombreAvis || 0 }} avis)</span>
            } @else {
              <span class="muted">Nouveau · aucun avis</span>
            }
          </p>
          <div class="service-card-foot">
            <strong>{{ service.tarif }} DT</strong>
            @if (service.disponible) {
              <span class="badge available">Disponible</span>
            } @else {
              <span class="badge unavailable">Indisponible</span>
            }
          </div>
        </a>
      }
      @if (page.totalPages > 1) {
        <nav class="pagination" aria-label="Pagination des résultats">
          <button type="button" [disabled]="page.page === 0" (click)="changePage(page.page - 1)">Précédent</button>
          <span>Page {{ page.page + 1 }} sur {{ page.totalPages }}</span>
          <button type="button" [disabled]="page.page + 1 >= page.totalPages" (click)="changePage(page.page + 1)">
            Suivant
          </button>
        </nav>
      }
    }
  `,
})
export class Services implements OnInit {
  private readonly api = inject(ClientApi);
  q = '';
  categorie = '';
  zone = '';
  disponible = false;
  noteMin = 0;
  sort = 'pertinence';
  categories: string[] = [];
  categoryIcons: Record<string, string> = {};
  locations: string[] = [];
  categoriesExpanded = false;
  page: PageDto<ServiceItem> = { content: [], page: 0, size: 12, totalElements: 0, totalPages: 0 };
  error = '';
  loading = false;

  ngOnInit(): void {
    this.api.categories().subscribe({ next: (categories) => (this.categories = categories) });
    this.api.categoriesDetailed().subscribe({
      next: (items) => {
        for (const item of items) {
          if (item.icone) this.categoryIcons[item.nom] = item.icone;
        }
      },
    });
    this.api.locations().subscribe({ next: (locations) => (this.locations = locations) });
    this.search();
  }

  search(): void {
    this.loading = true;
    this.error = '';
    this.api
      .services({
        q: this.q,
        categorie: this.categorie,
        zone: this.zone,
        disponible: this.disponible || undefined,
        noteMin: this.noteMin || undefined,
        sort: this.sort,
        page: this.page.page,
        size: this.page.size,
      })
      .subscribe({
        next: (page) => (this.page = page),
        error: (error: unknown) => {
          this.error = getErrorMessage(error, 'Impossible de charger les services.');
          this.loading = false;
        },
        complete: () => (this.loading = false),
      });
  }

  chooseCategory(category: string): void {
    this.categorie = category;
    this.page.page = 0;
    this.search();
  }

  changePage(page: number): void {
    this.page.page = page;
    this.search();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  retry(): void {
    this.search();
  }

  reset(): void {
    this.q = '';
    this.categorie = '';
    this.zone = '';
    this.disponible = false;
    this.noteMin = 0;
    this.sort = 'pertinence';
    this.page.page = 0;
    this.search();
  }
}
