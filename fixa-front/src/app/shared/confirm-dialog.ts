import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="cancel()">
        <div
          class="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          (click)="$event.stopPropagation()"
        >
          <h2 id="confirm-dialog-title">{{ title() }}</h2>
          <p>{{ message() }}</p>
          <div class="modal-actions">
            <button type="button" class="button-secondary" (click)="cancel()">Retour</button>
            <button type="button" (click)="confirm()">{{ confirmLabel() }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialog {
  readonly open = input(false);
  readonly title = input('Confirmation');
  readonly message = input('');
  readonly confirmLabel = input('Confirmer');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  confirm(): void {
    this.confirmed.emit();
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
