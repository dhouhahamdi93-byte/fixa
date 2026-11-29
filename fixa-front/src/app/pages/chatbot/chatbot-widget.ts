import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ClientApi, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

interface ChatMessage {
  from: 'bot' | 'me';
  text: string;
  services?: ServiceItem[];
}

@Component({
  selector: 'app-chatbot-widget',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="chat-widget">
      @if (open()) {
        <section class="chat-panel" aria-label="Assistant Fixa">
          <header class="chat-header">
            <strong>Assistant Fixa</strong>
            <button type="button" class="chat-close" aria-label="Fermer l'assistant" (click)="open.set(false)">
              ×
            </button>
          </header>

          @if (!auth.user()) {
            <div class="chat-invite">
              <p>Connectez-vous pour discuter avec l'assistant et recevoir des suggestions de services.</p>
              <a routerLink="/login" [queryParams]="{ returnUrl: router.url }">Se connecter</a>
            </div>
          } @else {
            <div class="chat-history" aria-live="polite">
              @for (message of messages(); track $index) {
                <div class="msg" [class.me]="message.from === 'me'">
                  <p>{{ message.text }}</p>
                  @for (service of message.services ?? []; track service.id) {
                    <a class="chat-card" [routerLink]="['/services', service.id]" (click)="open.set(false)">
                      <strong>{{ service.titre }}</strong>
                      <span>{{ service.categorie }} · {{ service.zone }} · {{ service.tarif }} DT</span>
                    </a>
                  }
                </div>
              }
            </div>
            @if (suggestions().length) {
              <div class="chat-suggestions">
                @for (suggestion of suggestions(); track suggestion) {
                  <button type="button" (click)="quick(suggestion)">{{ suggestion }}</button>
                }
              </div>
            }
            @if (error) {
              <p class="error">{{ error }}</p>
            }
            <form class="inline-form chat-form" (ngSubmit)="send()">
              <input name="message" [(ngModel)]="message" aria-label="Votre message" placeholder="Votre question..." />
              <button type="submit" [disabled]="loading || !message.trim()">Envoyer</button>
            </form>
          }
        </section>
      }
      <button
        type="button"
        class="chat-fab"
        [attr.aria-expanded]="open()"
        aria-label="Ouvrir l'assistant Fixa"
        (click)="toggle()"
      >
        {{ open() ? '×' : '💬' }}
      </button>
    </div>
  `,
})
export class ChatbotWidget {
  readonly auth = inject(AuthService);
  readonly router = inject(Router);
  private readonly api = inject(ClientApi);
  readonly open = signal(false);
  readonly messages = signal<ChatMessage[]>([]);
  readonly suggestions = signal<string[]>([]);
  message = '';
  error = '';
  loading = false;

  constructor() {
    effect(() => {
      if (this.auth.user()) {
        this.loadSuggestions();
        this.restore();
      } else {
        this.suggestions.set([]);
        this.messages.set([]);
      }
    });
  }

  toggle(): void {
    this.open.update((value) => !value);
  }

  quick(text: string): void {
    this.send(text);
  }

  send(text?: string): void {
    const content = (text ?? this.message).trim();
    if (!content || this.loading || !this.auth.user()) return;
    this.messages.update((list) => [...list, { from: 'me', text: content }]);
    this.message = '';
    this.error = '';
    this.loading = true;
    this.api.chat(content).subscribe({
      next: (response) => {
        this.messages.update((list) => [...list,
          { from: 'bot', text: response.reponse, services: response.services }]);
        this.persist();
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Le chatbot est momentanément indisponible.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  private loadSuggestions(): void {
    this.api.chatSuggestions().subscribe({ next: (list) => this.suggestions.set(list) });
  }

  private storageKey(): string {
    return `fixa_chat_${this.auth.user()?.nom ?? 'invite'}`;
  }

  private persist(): void {
    localStorage.setItem(this.storageKey(), JSON.stringify(this.messages()));
  }

  private restore(): void {
    const stored = localStorage.getItem(this.storageKey());
    if (!stored) return;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        this.messages.set(parsed as ChatMessage[]);
      }
    } catch {
      localStorage.removeItem(this.storageKey());
    }
  }
}
