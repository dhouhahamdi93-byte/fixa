import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ClientApi, ProviderPublic } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';
import { Rating } from '../../shared/rating';
import { SignalementModal } from '../../shared/signalement-modal';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-fournisseur',
  standalone: true,
  imports: [DecimalPipe, RouterLink, Rating, SignalementModal],
  template: `
    @if (loading) {
      <div class="card skeleton" aria-hidden="true"></div>
    } @else if (error) {
      <div class="card error-state" role="alert">
        <p class="error">{{ error }}</p>
        <button type="button" (click)="load()">Réessayer</button>
      </div>
    } @else if (provider; as item) {
      <article class="card">
        <h1>{{ item.nom }}</h1>
        <p class="muted">{{ item.domaine || 'Professionnel' }} · {{ item.zone || 'Zone non renseignée' }}</p>
        <p class="service-rating">
          @if (item.noteMoyenne != null) {
            <app-rating [value]="item.noteMoyenne" [readonly]="true" />
            {{ item.noteMoyenne | number: '1.1-1' }}/5
            <span class="muted">({{ item.nombreAvis || 0 }} avis)</span>
          } @else {
            <span class="muted">Nouveau · aucun avis</span>
          }
        </p>
        <button type="button" class="link-button" (click)="openSignalement()">Signaler ce profil</button>
      </article>
      @if (signalSuccess) {
        <p class="success" role="status">{{ signalSuccess }}</p>
      }
      <h2>Ses services</h2>
      @for (service of item.services; track service.id) {
        <a class="card card-link service-card" [routerLink]="['/services', service.id]">
          <div class="service-card-head">
            <h3>{{ service.titre }}</h3>
            <strong>{{ service.tarif }} DT</strong>
          </div>
          <p class="muted">{{ service.categorie }} · {{ service.zone }}</p>
        </a>
      } @empty {
        <div class="card empty-state"><p>Aucun service publié pour le moment.</p></div>
      }
    }
    <app-signalement-modal
      #signalementModal
      [open]="signalOpen"
      cibleType="FOURNISSEUR"
      [cibleId]="id"
      (submitted)="submitSignalement()"
      (cancelled)="signalOpen = false"
    />
  `,
})
export class Fournisseur implements OnInit {
  private readonly api = inject(ClientApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  @ViewChild(SignalementModal) private signalementModal?: SignalementModal;
  id = 0;
  provider: ProviderPublic | null = null;
  error = '';
  loading = false;
  signalOpen = false;
  signalSuccess = '';

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(this.id) || this.id <= 0) {
      this.error = 'Fournisseur introuvable.';
      return;
    }
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.fournisseur(this.id).subscribe({
      next: (provider) => (this.provider = provider),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible de charger ce profil.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  openSignalement(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.signalSuccess = '';
    this.signalOpen = true;
  }

  submitSignalement(): void {
    const values = this.signalementModal?.values();
    if (!values) return;
    this.api.signaler(values).subscribe({
      next: () => {
        this.signalOpen = false;
        this.signalementModal?.reset();
        this.signalSuccess = 'Votre signalement a été envoyé. Merci pour votre vigilance.';
        this.toast.success('Signalement envoyé.');
      },
      error: (error: unknown) => {
        const message = getErrorMessage(error, 'Impossible d’envoyer le signalement.');
        this.signalementModal?.fail(message);
        this.toast.error(message);
      },
    });
  }
}
