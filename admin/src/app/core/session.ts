/** @file Who is signed in, and the guards that send people to setup or sign-in. */
import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Api } from './api';
import { createPasskey, getPasskey } from './webauthn';

/** The three states the admin can be in. */
export type SessionState = 'setup' | 'signed-out' | 'signed-in';

/** Keeps the session state, so the guards and the pages agree. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly api = inject(Api);

  /** The state, or null until the first check. */
  readonly state = signal<SessionState | null>(null);

  /** Asks the API for the state, once. */
  async load(): Promise<SessionState> {
    const known = this.state();
    if (known) return known;
    const { setupOpen, signedIn } = await this.api.session();
    const state = setupOpen ? 'setup' : signedIn ? 'signed-in' : 'signed-out';
    this.state.set(state);
    return state;
  }

  /** Signs in with a passkey on this device. */
  async signIn(): Promise<void> {
    await this.api.signIn(await getPasskey(await this.api.signInOptions()));
    this.state.set('signed-in');
  }

  /** Registers the first passkey, which finishes setup and signs in. */
  async finishSetup(code: string, name: string): Promise<void> {
    await this.api.finishSetup(code, name, await createPasskey(await this.api.setupPasskeyOptions(code)));
    this.state.set('signed-in');
  }

  /** Signs out. */
  async signOut(): Promise<void> {
    await this.api.signOut();
    this.state.set('signed-out');
  }
}

/** Where each state belongs. */
const HOME: Record<SessionState, string> = { setup: '/setup', 'signed-out': '/sign-in', 'signed-in': '/' };

/**
 * Makes a guard that only lets one state through, and sends the others to where they belong.
 *
 * @param wanted - the state the page is for
 * @returns the guard
 */
export function only(wanted: SessionState): CanActivateFn {
  return async () => {
    const session = inject(Session);
    const router = inject(Router);
    try {
      const state = await session.load();
      return state === wanted || router.parseUrl(HOME[state]);
    } catch {
      return router.parseUrl('/unavailable');
    }
  };
}
