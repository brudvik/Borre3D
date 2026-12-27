/** @file The bar at the top of every page after signing in. */
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from '../core/session';

/** Navigation, a link to the model, and signing out. */
@Component({
  selector: 'b3d-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <b>Borre3D</b>
      <nav aria-label="Admin">
        <a routerLink="/" routerLinkActive="here" [routerLinkActiveOptions]="{ exact: true }">Innsendinger</a>
        <a routerLink="/passkeys" routerLinkActive="here">Passnøkler</a>
        <a href="/" target="_blank">Åpne modellen</a>
      </nav>
      <button (click)="signOut()">Logg ut</button>
    </header>
    <main><router-outlet /></main>
  `,
  styleUrl: './shell.css',
})
export class Shell {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  /** Ends the session and shows the sign-in page. */
  protected async signOut(): Promise<void> {
    await this.session.signOut();
    await this.router.navigateByUrl('/sign-in');
  }
}
