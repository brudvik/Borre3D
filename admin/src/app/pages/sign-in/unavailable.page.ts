/** @file Shown when the server or its database does not answer. */
import { Component } from '@angular/core';

/** Explains, and offers to try again. */
@Component({
  selector: 'b3d-unavailable',
  template: `
    <main class="gate">
      <div class="stack">
        <h1>Databasen svarer ikke</h1>
        <p>
          Modellen virker som før, men innsendingene kan ikke leses akkurat nå. Sjekk at MySQL kjører, og se
          loggen på serveren.
        </p>
        <a class="button" href="/admin/">Prøv igjen</a>
      </div>
    </main>
  `,
})
export class UnavailablePage {}
