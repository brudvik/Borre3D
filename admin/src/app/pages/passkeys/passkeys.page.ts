/** @file The administrator's passkeys. */
import { Component, inject, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../core/api';
import { errorText, timeText } from '../../core/texts';
import { createPasskey } from '../../core/webauthn';

/** Lists the passkeys, adds new ones and removes old ones. */
@Component({
  selector: 'b3d-passkeys',
  imports: [FormsModule],
  template: `
    <div class="stack">
      <h1>Passnøkler</h1>
      <p>Ha gjerne to, for eksempel på PC-en og på telefonen. Da kommer du inn selv om du mister den ene.</p>
      <ul>
        @for (key of keys.value(); track key.id) {
          <li>
            <div>
              <b>{{ key.name }}</b>
              <span class="quiet">
                Virker på {{ key.host }}. Laget {{ timeText(key.createdAtUtc) }}.
                {{
                  key.lastUsedAtUtc ? 'Sist brukt ' + timeText(key.lastUsedAtUtc) + '.' : 'Ikke brukt ennå.'
                }}
              </span>
            </div>
            @if (keys.value()!.length > 1) {
              <button
                [disabled]="busy()"
                (click)="removing() === key.id ? remove(key.id) : removing.set(key.id)"
              >
                {{ removing() === key.id ? 'Trykk igjen for å fjerne' : 'Fjern' }}
              </button>
            }
          </li>
        }
      </ul>
      <form class="row" (ngSubmit)="add()">
        <input
          name="name"
          aria-label="Navn på ny passnøkkel"
          placeholder="Navn, f.eks. Telefonen"
          [(ngModel)]="name"
        />
        <button class="main" [disabled]="busy()">Legg til passnøkkel</button>
      </form>
      @if (error(); as text) {
        <p class="error" role="alert">{{ text }}</p>
      }
    </div>
  `,
  styles: `
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      border-top: 1px solid var(--line);
    }
    li {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
      padding: 14px 0;
      border-bottom: 1px solid var(--line);
    }
    li div {
      display: grid;
    }
    input {
      flex: 1;
      min-width: 200px;
    }
  `,
})
export class PasskeysPage {
  private readonly api = inject(Api);

  protected readonly timeText = timeText;
  protected readonly keys = resource({ loader: () => this.api.passkeys() });
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly removing = signal<string | null>(null);
  protected name = '';

  /** Registers a passkey on this device, or on a telephone that the browser connects to. */
  protected add(): Promise<void> {
    return this.run(async () => {
      await this.api.addPasskey(this.name, await createPasskey(await this.api.passkeyOptions()));
      this.name = '';
    });
  }

  /** Removes a passkey. Other sessions end. */
  protected remove(id: string): Promise<void> {
    return this.run(() => this.api.removePasskey(id));
  }

  private async run(work: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await work();
      this.keys.reload();
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
      this.removing.set(null);
    }
  }
}
