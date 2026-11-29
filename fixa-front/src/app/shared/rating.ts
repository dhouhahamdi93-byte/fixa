import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-rating',
  standalone: true,
  template: `
    <div
      class="rating"
      [attr.aria-label]="readonly() ? (value() ?? 0) + ' sur 5 étoiles' : 'Choisir une note sur 5 étoiles'"
    >
      @for (star of stars; track star) {
        @if (readonly()) {
          <span class="star" [class.filled]="star <= (value() ?? 0)" aria-hidden="true">★</span>
        } @else {
          <button
            type="button"
            class="star"
            [class.filled]="star <= (value() ?? 0)"
            [attr.aria-label]="star + ' étoile' + (star > 1 ? 's' : '')"
            [attr.aria-pressed]="star === value()"
            (click)="select(star)"
          >
            ★
          </button>
        }
      }
    </div>
  `,
})
export class Rating {
  readonly value = input<number | null>(null);
  readonly readonly = input(false);
  readonly changed = output<number>();
  readonly stars = [1, 2, 3, 4, 5];

  select(star: number): void {
    if (!this.readonly()) {
      this.changed.emit(star);
    }
  }
}
