import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ClientApi, Review, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (service; as item) {
      <article class="card">
        <h1>{{ item.titre }}</h1>
        <p>{{ item.categorie }} · {{ item.zone }} · {{ item.tarif }} DT</p>
        @if (item.description) {
          <p>{{ item.description }}</p>
        }
      </article>
      <section class="card">
        <h2>Demander un rendez-vous</h2>
        <form (ngSubmit)="reserve()">
          <label for="date">Date et heure</label>
          <input id="date" name="date" type="datetime-local" [(ngModel)]="date" required />
          @if (message) {
            <p [class.error]="isError" [class.success]="!isError">{{ message }}</p>
          }
          <button type="submit" [disabled]="loading">Envoyer la demande</button>
        </form>
      </section>
    } @else if (loadError) {
      <p class="error">{{ loadError }}</p>
    }
    <section>
      <h2>Avis</h2>
      @for (review of reviews; track review.id) {
        <article class="card">
          <strong>{{ review.note }}/5 · {{ review.clientNom }}</strong>
          <p>{{ review.commentaire }}</p>
        </article>
      } @empty {
        <p>Aucun avis pour le moment.</p>
      }
    </section>
  `,
})
export class ServiceDetail implements OnInit {
  private readonly api = inject(ClientApi);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  service: ServiceItem | null = null;
  reviews: Review[] = [];
  date = '';
  message = '';
  loadError = '';
  isError = false;
  loading = false;
  private serviceId = 0;

  ngOnInit(): void {
    this.serviceId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(this.serviceId) || this.serviceId <= 0) {
      this.loadError = 'Service introuvable.';
      return;
    }

    this.api.getService(this.serviceId).subscribe({
      next: (service) => (this.service = service),
      error: (error: unknown) => {
        this.loadError = getErrorMessage(error, 'Impossible de charger ce service.');
      },
    });
    this.api.getAvis(this.serviceId).subscribe({
      next: (reviews) => (this.reviews = reviews),
      error: (error: unknown) => {
        this.loadError = getErrorMessage(error, 'Impossible de charger les avis.');
      },
    });
  }

  reserve(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login']);
      return;
    }
    if (!this.date) {
      this.isError = true;
      this.message = 'Veuillez choisir une date et une heure.';
      return;
    }

    this.loading = true;
    this.message = '';
    this.api.reserver(this.serviceId, `${this.date}:00`).subscribe({
      next: () => {
        this.isError = false;
        this.message = 'Votre demande a bien été envoyée.';
      },
      error: (error: unknown) => {
        this.isError = true;
        this.message = getErrorMessage(error, 'Impossible d’envoyer la demande.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
