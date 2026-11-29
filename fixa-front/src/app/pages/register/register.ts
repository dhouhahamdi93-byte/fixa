import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { getErrorMessage } from '../../core/http-error';
import { PasswordStrength } from '../../shared/password-strength';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PasswordStrength],
  template: `
    <section class="card">
      <h1>Inscription</h1>
      @if (invited) {
        <p class="info">Créez votre compte pour continuer. Vous serez ramené à la page d'origine.</p>
      }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label for="nom">Nom</label>
        <input id="nom" formControlName="nom" autocomplete="name" />
        @if (showError('nom')) {
          <p class="field-error">Saisissez votre nom (2 caractères minimum).</p>
        }
        <label for="email">Email</label>
        <input id="email" formControlName="email" type="email" autocomplete="email" />
        @if (showError('email')) {
          <p class="field-error">Saisissez une adresse email valide.</p>
        }
        <label for="telephone">Téléphone</label>
        <input id="telephone" formControlName="telephone" type="tel" autocomplete="tel" />
        @if (showError('telephone')) {
          <p class="field-error">Saisissez un numéro valide (8 chiffres minimum).</p>
        }
        <label for="adresse">Adresse</label>
        <input id="adresse" formControlName="adresse" autocomplete="street-address" />
        @if (showError('adresse')) {
          <p class="field-error">L'adresse est obligatoire.</p>
        }
        <label for="password">Mot de passe</label>
        <input id="password" formControlName="password" type="password" autocomplete="new-password" />
        <app-password-strength [value]="passwordDraft()" />
        @if (showError('password')) {
          <p class="field-error">6 caractères minimum.</p>
        }
        @if (error) {
          <p class="error" role="alert">{{ error }}</p>
        }
        <button type="submit" [disabled]="loading">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a routerLink="/login" [queryParams]="invited ? { returnUrl: returnUrl } : null">Se connecter</a></p>
    </section>
  `,
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s-]{7,19}$/)]],
    adresse: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  readonly passwordDraft = signal('');
  error = '';
  loading = false;
  readonly returnUrl = this.safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
  readonly invited = this.route.snapshot.queryParamMap.has('returnUrl');

  constructor() {
    this.form.controls.password.valueChanges.subscribe((value) => this.passwordDraft.set(value));
  }

  showError(field: 'nom' | 'email' | 'telephone' | 'adresse' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.touched && control.invalid;
  }

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Inscription impossible. Réessayez.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  private safeReturnUrl(value: string | null): string {
    return value && value.startsWith('/') && !value.startsWith('//') ? value : '/services';
  }
}
