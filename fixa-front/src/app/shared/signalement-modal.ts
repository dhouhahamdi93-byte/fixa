import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-signalement-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="cancel()">
        <div
          class="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signalement-title"
          (click)="$event.stopPropagation()"
        >
          <h2 id="signalement-title">Signaler un problème</h2>
          <p class="hint">Votre signalement sera examiné par l'équipe Fixa.</p>
          <form #form="ngForm" (ngSubmit)="submit()">
            <label for="motif">Motif</label>
            <select id="motif" name="motif" [(ngModel)]="motif" required>
              <option value="">Choisir un motif</option>
              @for (option of motifs; track option) {
                <option [value]="option">{{ option }}</option>
              }
            </select>
            <label for="description">Description</label>
            <textarea
              id="description"
              name="description"
              [(ngModel)]="description"
              required
              minlength="10"
              maxlength="2000"
            ></textarea>
            @if (error) {
              <p class="error" role="alert">{{ error }}</p>
            }
            <div class="modal-actions">
              <button type="button" class="button-secondary" (click)="cancel()">Annuler</button>
              <button type="submit" [disabled]="form.invalid || loading">Envoyer le signalement</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class SignalementModal {
  readonly open = input(false);
  readonly cibleType = input('SERVICE');
  readonly cibleId = input(0);
  readonly submitted = output<void>();
  readonly cancelled = output<void>();

  readonly motifs = [
    'Contenu inapproprié',
    'Comportement inapproprié',
    'Information inexacte',
    'Suspicion d’arnaque',
    'Autre',
  ];
  motif = '';
  description = '';
  error = '';
  loading = false;

  submit(): void {
    this.error = '';
    this.loading = true;
    this.submitted.emit();
  }

  reset(): void {
    this.loading = false;
    this.motif = '';
    this.description = '';
  }

  cancel(): void {
    this.cancelled.emit();
  }

  values(): { motif: string; description: string; cibleType: string; cibleId: number } {
    return {
      motif: this.motif,
      description: this.description,
      cibleType: this.cibleType(),
      cibleId: this.cibleId(),
    };
  }

  fail(message: string): void {
    this.error = message;
    this.loading = false;
  }
}
