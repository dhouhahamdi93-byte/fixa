import { Component, effect, inject, OnDestroy, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from './core/auth.service';
import { ClientApi } from './core/client-api';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly api = inject(ClientApi);
  readonly isSplash = signal(this.router.url === '/' || this.router.url === '');
  notificationCount = 0;
  private readonly routerSubscription: Subscription;

  constructor() {
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isSplash.set(event.urlAfterRedirects === '/' || event.urlAfterRedirects === '');
      }
    });

    effect(() => {
      if (this.auth.user()) {
        this.loadNotifications();
      } else {
        this.notificationCount = 0;
      }
    });
  }

  ngOnDestroy(): void {
    this.routerSubscription.unsubscribe();
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/services']);
  }

  private loadNotifications(): void {
    this.api.notifications().subscribe({
      next: (notifications) => (this.notificationCount = notifications.length),
      error: () => (this.notificationCount = 0),
    });
  }
}
