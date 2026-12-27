/** @file The sign-in page. */
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from '../../core/session';
import { errorText } from '../../core/texts';
import { passkeysSupported } from '../../core/webauthn';

/** One button: the browser finds the passkey by itself. */
@Component({
  selector: 'b3d-sign-in',
  template: `
    <main class="gate">
      <div class="stack">
        <h1>Borre3D admin</h1>
        @if (supported) {
          <p>Logg inn med passnøkkelen din for å se hva folk har sendt inn.</p>
          @if (error(); as text) {
            <p class="error" role="alert">{{ text }}</p>
          }
          <button class="main" [disabled]="busy()" (click)="signIn()">Logg inn med passnøkkel</button>
        } @else {
          <p class="error">Denne nettleseren kan ikke bruke passnøkler her. Siden må åpnes over https.</p>
        }
        <a href="/">Til modellen</a>
      </div>
    </main>
  `,
})
export class SignInPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly supported = passkeysSupported();
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  /** Signs in and opens the inbox. */
  protected async signIn(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.session.signIn();
      await this.router.navigateByUrl('/');
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }
}
