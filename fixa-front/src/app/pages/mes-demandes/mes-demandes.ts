import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Appointment, ClientApi } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-mes-demandes',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <h1>Mes demandes</h1>
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    @if (!loading && demandes.length === 0 && !error) {
      <p>Vous n’avez pas encore de demande.</p>
    }
    @for (demande of demandes; track demande.id) {
      <article class="card">
        <h2>{{ demande.service.titre }}</h2>
        <p>{{ demande.date | date: 'dd/MM/yyyy HH:mm' }}</p>
        <span class="badge" [class]="demande.statut">{{ demande.statut }}</span>
        @if (demande.statut === 'EN_ATTENTE' || demande.statut === 'ACCEPTEE') {
          <button type="button" (click)="cancel(demande)" [disabled]="loading">
            Annuler
          </button>
        }
        @if (demande.statut === 'TERMINEE') {
          @if (reviewingId === demande.id) {
            <form (ngSubmit)="submitReview(demande)">
              <label [for]="'note-' + demande.id">Note</label>
              <select [id]="'note-' + demande.id" name="note" [(ngModel)]="note" required>
                @for (value of [1, 2, 3, 4, 5]; track value) {
                  <option [ngValue]="value">{{ value }}/5</option>
                }
              </select>
              <label [for]="'comment-' + demande.id">Commentaire</label>
              <textarea
                [id]="'comment-' + demande.id"
                name="commentaire"
                [(ngModel)]="commentaire"
                required
              ></textarea>
              <button type="submit" [disabled]="loading">Envoyer mon avis</button>
            </form>
          } @else {
            <button type="button" (click)="startReview(demande.id)">Donner un avis</button>
          }
        }
      </article>
    }
  `,
})
export class MesDemandes implements OnInit {
  private readonly api = inject(ClientApi);
  demandes: Appointment[] = [];
  error = '';
  loading = false;
  reviewingId: number | null = null;
  note = 5;
  commentaire = '';

  ngOnInit(): void {
    this.load();
  }

  cancel(demande: Appointment): void {
    this.loading = true;
    this.error = '';
    this.api.annuler(demande.id).subscribe({
      next: () => {
        demande.statut = 'ANNULEE';
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible d’annuler cette demande.');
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
  }

  submitReview(demande: Appointment): void {
    this.loading = true;
    this.error = '';
    this.api.noter(demande.id, this.note, this.commentaire).subscribe({
      next: () => {
        this.reviewingId = null;
        this.error = '';
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Impossible d’envoyer votre avis.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  private load(): void {
    this.loading = true;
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
