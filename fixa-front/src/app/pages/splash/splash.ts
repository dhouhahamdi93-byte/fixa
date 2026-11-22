import { Component, inject, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-splash',
  standalone: true,
  template: `
    <section class="splash">
      <h1>Fixa</h1>
      <p>Le bon pro au bon moment</p>
    </section>
  `,
  styles: `
    .splash {
      position: fixed;
      inset: 0;
      display: grid;
      place-content: center;
      text-align: center;
      background: #1e3a8a;
      color: #fff;
    }
    h1 {
      margin: 0;
      font-size: clamp(3.5rem, 12vw, 7rem);
      line-height: 1;
    }
    p {
      margin: 1rem 0 0;
      font-size: clamp(1.1rem, 3vw, 1.5rem);
    }
  `,
})
export class Splash implements OnDestroy {
  private readonly router = inject(Router);
  private readonly timer = globalThis.setTimeout(() => {
    void this.router.navigate(['/services']);
  }, 2000);

  ngOnDestroy(): void {
    globalThis.clearTimeout(this.timer);
  }
}
