import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card">
      <h1>Connexion</h1>
      @if (invited) {
        <p class="info">Connectez-vous pour continuer votre parcours. Vous serez ramené à la page d'origine.</p>
      }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label for="email">Email</label>
        <input id="email" formControlName="email" type="email" autocomplete="email" />
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <p class="field-error">Saisissez une adresse email valide.</p>
        }
        <label for="password">Mot de passe</label>
        <input id="password" formControlName="password" type="password" autocomplete="current-password" />
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="field-error">Le mot de passe est obligatoire.</p>
        }
        @if (error) {
          <p class="error" role="alert">{{ error }}</p>
        }
        <button type="submit" [disabled]="loading">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a routerLink="/register" [queryParams]="invited ? { returnUrl: returnUrl } : null">Créer un compte</a></p>
    </section>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  error = '';
  loading = false;
  readonly returnUrl = this.safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
  readonly invited = this.route.snapshot.queryParamMap.has('returnUrl');

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Connexion impossible. Réessayez.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  private safeReturnUrl(value: string | null): string {
    return value && value.startsWith('/') && !value.startsWith('//') ? value : '/services';
  }
}
