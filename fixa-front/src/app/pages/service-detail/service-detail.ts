import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ClientApi, Review, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';
import { Rating } from '../../shared/rating';
import { SignalementModal } from '../../shared/signalement-modal';
import { ToastService } from '../../shared/toast.service';

const futureDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  return new Date(String(control.value)).getTime() > Date.now() ? null : { past: true };
};

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, Rating, SignalementModal],
  template: `
    @if (!service && !loadError) {
      <div class="card skeleton" aria-hidden="true"></div>
    }
    @if (service; as item) {
      <article class="card">
        <h1>{{ item.titre }}</h1>
        <p class="muted">{{ item.categorie }} · {{ item.zone }}</p>
        @if (item.description) {
          <p>{{ item.description }}</p>
        }
        <div class="service-card-foot">
          <strong>{{ item.tarif }} DT</strong>
          @if (item.disponible) {
            <span class="badge available">Disponible</span>
          } @else {
            <span class="badge unavailable">Indisponible</span>
          }
        </div>
        <p class="service-rating">
          @if (item.noteMoyenne != null) {
            <app-rating [value]="item.noteMoyenne" [readonly]="true" />
            {{ item.noteMoyenne }}/5 · {{ item.nombreAvis || 0 }} avis
          } @else {
            <span class="muted">Nouveau · aucun avis</span>
          }
        </p>
        @if (item.fournisseur; as provider) {
          <p>
            Proposé par
            <a [routerLink]="['/fournisseurs', provider.id]">{{ provider.nom }}</a>
            @if (provider.domaine) { <span class="muted">· {{ provider.domaine }}</span> }
          </p>
        }
        <button type="button" class="link-button" (click)="openSignalement()">Signaler ce service</button>
      </article>
      <section class="card">
        <h2>Demander un rendez-vous</h2>
        <form [formGroup]="form" (ngSubmit)="reserve()">
          <label for="date">Date et heure</label>
          <input id="date" formControlName="date" type="datetime-local" [min]="minDate" />
          @if (form.controls.date.touched && form.controls.date.invalid) {
            <p class="field-error">Choisissez une date et une heure futures.</p>
          }
          <p class="hint">L'annulation n'est possible que jusqu'à 24 h avant le rendez-vous.</p>
          <label for="adresse">Adresse d'intervention</label>
          <input id="adresse" formControlName="adresse" maxlength="500" />
          @if (form.controls.adresse.touched && form.controls.adresse.invalid) {
            <p class="field-error">L'adresse d'intervention est obligatoire.</p>
          }
          <label for="message">Message pour le professionnel</label>
          <textarea id="message" formControlName="message" maxlength="1000"></textarea>
          @if (feedback) {
            <p [class.error]="isError" [class.success]="!isError" role="status">{{ feedback }}</p>
          }
          <button type="submit" [disabled]="form.invalid || loading">Envoyer la demande</button>
        </form>
      </section>
    } @else if (loadError) {
      <div class="card error-state" role="alert"><p class="error">{{ loadError }}</p></div>
    }
    <section>
      <h2>Avis</h2>
      @for (review of reviews; track review.id) {
        <article class="card">
          <div class="service-card-head">
            <app-rating [value]="review.note" [readonly]="true" />
            <strong>{{ review.clientNom }}</strong>
          </div>
          <p>{{ review.commentaire }}</p>
        </article>
      } @empty {
        <p>Aucun avis pour le moment.</p>
      }
    </section>

    @if (signalSuccess) {
      <p class="success" role="status">{{ signalSuccess }}</p>
    }
    <app-signalement-modal
      #signalementModal
      [open]="signalOpen"
      cibleType="SERVICE"
      [cibleId]="serviceId"
      (submitted)="submitSignalement()"
      (cancelled)="signalOpen = false"
    />
  `,
})
export class ServiceDetail implements OnInit {
  private readonly api = inject(ClientApi);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  @ViewChild(SignalementModal) private signalementModal?: SignalementModal;
  service: ServiceItem | null = null;
  reviews: Review[] = [];
  readonly form = this.fb.nonNullable.group({
    date: ['', [Validators.required, futureDate]],
    adresse: ['', [Validators.required, Validators.maxLength(500)]],
    message: ['', Validators.maxLength(1000)],
  });
  feedback = '';
  loadError = '';
  isError = false;
  loading = false;
  readonly minDate = this.toLocalInput(new Date(Date.now() + 60 * 60 * 1000));
  signalOpen = false;
  signalSuccess = '';
  serviceId = 0;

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
      this.isError = true;
      this.feedback = 'Connectez-vous pour demander ce rendez-vous. Vous serez ramené à cette page.';
      void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.feedback = '';
    const { date, adresse, message } = this.form.getRawValue();
    this.api.reserver(this.serviceId, `${date}:00`, adresse.trim(), message.trim()).subscribe({
      next: () => {
        this.isError = false;
        this.feedback = 'Votre demande a bien été envoyée. Suivez son statut dans « Mes demandes ».';
        this.toast.success('Demande de rendez-vous envoyée.');
        this.api.notifyNotificationsChanged();
        this.form.reset({ date: '', adresse: '', message: '' });
      },
      error: (error: unknown) => {
        this.isError = true;
        this.feedback = getErrorMessage(error, 'Impossible d’envoyer la demande.');
        this.toast.error(this.feedback);
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  openSignalement(): void {
    if (!this.auth.isLoggedIn()) {
      this.isError = true;
      this.feedback = 'Connectez-vous pour signaler ce service. Vous serez ramené à cette page.';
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
        this.signalementModal?.fail(getErrorMessage(error, 'Impossible d’envoyer le signalement.'));
      },
    });
  }

  private toLocalInput(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
}
