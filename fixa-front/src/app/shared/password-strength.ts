import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-password-strength',
  standalone: true,
  template: `
    <div class="password-strength">
      <div class="password-strength-bar" aria-hidden="true">
        @for (level of levels; track level) {
          <span [class.filled]="level <= score()" [class.strong]="score() >= 4"></span>
        }
      </div>
      <small>Force du mot de passe : {{ label() }}</small>
    </div>
  `,
})
export class PasswordStrength {
  readonly value = input('');
  readonly levels = [1, 2, 3, 4];

  readonly score = computed(() => {
    const password = this.value();
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.max(1, score);
  });

  readonly label = computed(() => ['Faible', 'Faible', 'Moyenne', 'Bonne', 'Excellente'][this.score()]);
}
