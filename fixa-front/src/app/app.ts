import { DatePipe } from '@angular/common';
import { Component, effect, inject, OnDestroy, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from './core/auth.service';
import { ClientApi, NotificationItem } from './core/client-api';
import { ChatbotWidget } from './pages/chatbot/chatbot-widget';
import { ToastContainer } from './shared/toast-container';

@Component({
  selector: 'app-root',
  imports: [DatePipe, RouterLink, RouterOutlet, ChatbotWidget, ToastContainer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly api = inject(ClientApi);
  readonly isSplash = signal(this.router.url === '/' || this.router.url === '');
  readonly breadcrumb = signal('');
  readonly notificationsOpen = signal(false);
  readonly notifications = signal<NotificationItem[]>([]);
  readonly notificationsLoading = signal(false);
  readonly notificationsError = signal(false);
  readonly notificationCount = signal(0);
  private readonly routerSubscription: Subscription;

  constructor() {
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isSplash.set(event.urlAfterRedirects === '/' || event.urlAfterRedirects === '');
        this.breadcrumb.set(this.pageLabel(event.urlAfterRedirects.split('?')[0]));
        this.notificationsOpen.set(false);
      }
    });

    effect(() => {
      const version = this.api.notificationChanges();
      if (this.auth.user()) {
        this.loadNotifications(version);
      } else {
        this.notifications.set([]);
        this.notificationCount.set(0);
      }
    });
  }

  ngOnDestroy(): void {
    this.routerSubscription.unsubscribe();
  }

  logout(): void {
    this.auth.logout();
    this.notificationsOpen.set(false);
    void this.router.navigate(['/services']);
  }

  loadNotificationsRetry(): void {
    this.loadNotifications(this.api.notificationChanges());
  }

  toggleNotifications(): void {
    this.notificationsOpen.update((value) => !value);
    if (this.notificationsOpen() && this.auth.user()) {
      this.loadNotifications(this.api.notificationChanges());
    }
  }

  isRead(notification: NotificationItem): boolean {
    return this.readIds().includes(String(notification.rdvId));
  }

  markRead(notification: NotificationItem): void {
    const ids = this.readIds();
    ids.push(String(notification.rdvId));
    localStorage.setItem('fixa_notifications_read', JSON.stringify([...new Set(ids)]));
    this.notificationsOpen.set(false);
  }

  private readIds(): string[] {
    const stored = localStorage.getItem('fixa_notifications_read');
    if (!stored) return [];
    try {
      const parsed: unknown = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  private pageLabel(path: string): string {
    const labels: Record<string, string> = {
      '/services': 'Services',
      '/mes-demandes': 'Mes demandes',
      '/notifications': 'Notifications',
      '/chatbot': 'Assistant',
      '/profil': 'Mon profil',
      '/login': 'Connexion',
      '/register': 'Inscription',
    };
    if (labels[path]) return labels[path];
    if (path.startsWith('/services/')) return 'Détail du service';
    if (path.startsWith('/fournisseurs/')) return 'Profil du professionnel';
    return '';
  }

  private loadNotifications(_version: number): void {
    this.notificationsLoading.set(true);
    this.notificationsError.set(false);
    this.api.notifications().subscribe({
      next: (items) => {
        this.notifications.set(items);
        this.notificationCount.set(items.length);
      },
      error: () => {
        this.notificationsError.set(true);
        this.notifications.set([]);
        this.notificationCount.set(0);
      },
      complete: () => this.notificationsLoading.set(false),
    });
  }
}
