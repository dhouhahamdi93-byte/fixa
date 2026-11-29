import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Appointment, ClientApi } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { Rating } from '../../shared/rating';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-mes-demandes',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, ConfirmDialog, Rating],
  template: `
    <h1>Mes demandes</h1>
    <p class="page-lead">Suivez l'avancement de vos rendez-vous et gérez vos annulations.</p>

    <nav class="category-list" aria-label="Filtrer les demandes">
      @for (filter of filters; track filter.value) {
        <button type="button" class="chip" [class.active]="selectedFilter === filter.value" (click)="selectedFilter = filter.value">
          {{ filter.label }}
        </button>
      }
    </nav>

    @if (error) {
      <div class="card error-state" role="alert">
        <p class="error">{{ error }}</p>
        <button type="button" (click)="load()">Réessayer</button>
      </div>
    }
    @if (success) {
      <p class="success" role="status">{{ success }}</p>
    }
    @if (loading) {
      <div class="card skeleton" aria-hidden="true"></div>
      <div class="card skeleton skeleton-short" aria-hidden="true"></div>
    } @else if (!error) {
      @for (demande of filtered; track demande.id) {
        <article class="card demande-card">
          <div class="service-card-head">
            <h2>{{ demande.service.titre }}</h2>
            <span [class]="'badge ' + demande.statut">{{ label(demande.statut) }}</span>
          </div>
          <p class="muted">{{ demande.date | date: 'dd/MM/yyyy HH:mm' }} · {{ demande.service.zone }}</p>

          <ol class="timeline" aria-label="Suivi de la demande">
            <li class="done">Demande envoyée</li>
            <li [class.done]="isStepDone(demande, 'ACCEPTEE')">{{ stepLabel(demande, 'ACCEPTEE') }}</li>
            <li [class.done]="isStepDone(demande, 'TERMINEE')">{{ stepLabel(demande, 'TERMINEE') }}</li>
          </ol>

          <button type="button" class="link-button" (click)="toggleDetail(demande.id)">
            {{ expandedId === demande.id ? 'Masquer le détail' : 'Voir le détail' }}
          </button>
          @if (expandedId === demande.id) {
            <div class="detail-block">
              <p><strong>Adresse :</strong> {{ demande.adresse || 'Non renseignée' }}</p>
              <p><strong>Message :</strong> {{ demande.message || 'Aucun message' }}</p>
              <p><strong>Tarif :</strong> {{ demande.service.tarif }} DT</p>
              <a [routerLink]="['/services', demande.service.id]">Voir le service</a>
            </div>
          }

          @if (canCancel(demande)) {
            <button type="button" class="button-danger" (click)="askCancel(demande)" [disabled]="loading">
              Annuler la demande
            </button>
          } @else if (cancelReason(demande)) {
            <p class="hint">{{ cancelReason(demande) }}</p>
          }

          @if (demande.statut === 'TERMINEE') {
            @if (demande.noteDonnee) {
              <p class="badge available">Vous avez déjà évalué ce service.</p>
            } @else if (reviewingId === demande.id) {
              <form (ngSubmit)="submitReview(demande)">
                <label [id]="'note-label-' + demande.id">Votre note</label>
                <app-rating
                  [value]="note"
                  (changed)="note = $event"
                  [attr.aria-labelledby]="'note-label-' + demande.id"
                />
                <label [for]="'comment-' + demande.id">Commentaire</label>
                <textarea [id]="'comment-' + demande.id" name="commentaire" [(ngModel)]="commentaire"></textarea>
                <button type="submit" [disabled]="loading || note < 1">Envoyer mon avis</button>
              </form>
            } @else {
              <button type="button" (click)="startReview(demande.id)">Donner un avis</button>
            }
          }
        </article>
      } @empty {
        @if (!error) {
          <div class="card empty-state">
            <p>Vous n'avez pas encore de demande dans cette catégorie.</p>
            <a routerLink="/services">Parcourir les services</a>
          </div>
        }
      }
    }

    <app-confirm-dialog
      [open]="cancelTarget !== null"
      title="Annuler cette demande ?"
      message="Cette action est définitive. Le professionnel sera notifié de l'annulation."
      confirmLabel="Confirmer l'annulation"
      (confirmed)="confirmCancel()"
      (cancelled)="cancelTarget = null"
    />
  `,
})
export class MesDemandes implements OnInit {
  private readonly api = inject(ClientApi);
  private readonly toast = inject(ToastService);
  demandes: Appointment[] = [];
  readonly filters = [
    { value: '', label: 'Toutes' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'ACCEPTEE', label: 'Acceptées' },
    { value: 'REFUSEE', label: 'Refusées' },
    { value: 'ANNULEE', label: 'Annulées' },
    { value: 'TERMINEE', label: 'Terminées' },
  ];
  selectedFilter = '';
  error = '';
  success = '';
  loading = false;
  expandedId: number | null = null;
  cancelTarget: Appointment | null = null;
  reviewingId: number | null = null;
  note = 5;
  commentaire = '';

  get filtered(): Appointment[] {
    return this.selectedFilter
      ? this.demandes.filter((d) => d.statut === this.selectedFilter)
      : this.demandes;
  }

  ngOnInit(): void {
    this.load();
  }

  label(statut: string): string {
    return {
      EN_ATTENTE: 'En attente',
      ACCEPTEE: 'Acceptée',
      REFUSEE: 'Refusée',
      ANNULEE: 'Annulée',
      TERMINEE: 'Terminée',
    }[statut] ?? statut;
  }

  canCancel(demande: Appointment): boolean {
    return (
      (demande.statut === 'EN_ATTENTE' || demande.statut === 'ACCEPTEE') &&
      new Date(demande.date).getTime() > Date.now() + 24 * 60 * 60 * 1000
    );
  }

  cancelReason(demande: Appointment): string {
    if (demande.statut !== 'EN_ATTENTE' && demande.statut !== 'ACCEPTEE') {
      return 'Annulation impossible : cette demande est déjà close.';
    }
    if (!this.canCancel(demande)) {
      return 'Annulation impossible à moins de 24 h du rendez-vous.';
    }
    return '';
  }

  isStepDone(demande: Appointment, statut: string): boolean {
    if (statut === 'ACCEPTEE') {
      return ['ACCEPTEE', 'TERMINEE'].includes(demande.statut);
    }
    return demande.statut === 'TERMINEE';
  }

  stepLabel(demande: Appointment, statut: string): string {
    if (demande.statut === 'REFUSEE') return 'Demande refusée';
    if (demande.statut === 'ANNULEE') return 'Demande annulée';
    if (statut === 'ACCEPTEE') return 'Demande acceptée';
    return 'Service terminé';
  }

  toggleDetail(id: number): void {
    this.expandedId = this.expandedId === id ? null : id;
  }

  askCancel(demande: Appointment): void {
    this.cancelTarget = demande;
  }

  confirmCancel(): void {
    const target = this.cancelTarget;
    if (!target) return;
    this.loading = true;
    this.error = '';
    this.success = '';
    this.api.annuler(target.id).subscribe({
      next: () => {
        target.statut = 'ANNULEE';
        this.api.notifyNotificationsChanged();
        this.success = 'Votre demande a été annulée.';
        this.toast.success('Demande annulée.');
        this.cancelTarget = null;
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible d’annuler cette demande.');
        this.toast.error(this.error);
        this.cancelTarget = null;
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  startReview(id: number): void {
    this.reviewingId = id;
    this.note = 5;
    this.commentaire = '';
    this.error = '';
    this.success = '';
  }

  submitReview(demande: Appointment): void {
    this.loading = true;
    this.error = '';
    this.api.noter(demande.id, this.note, this.commentaire).subscribe({
      next: () => {
        this.reviewingId = null;
        this.api.notifyNotificationsChanged();
        this.success = 'Merci, votre avis a été publié.';
        this.toast.success('Votre avis a été publié.');
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible d’envoyer votre avis.');
        this.toast.error(this.error);
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.mesDemandes().subscribe({
      next: (demandes) => (this.demandes = demandes),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible de charger vos demandes.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
