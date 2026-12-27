/** @file First-run setup: the MySQL details, then a passkey. */
import { Component, inject, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { errorText } from '../../core/texts';
import { DatabaseStep } from './database-step';

/** Shows the step that is next. Nothing has to be written in a configuration file. */
@Component({
  selector: 'b3d-setup',
  imports: [FormsModule, DatabaseStep],
  templateUrl: './setup.page.html',
})
export class SetupPage {
  private readonly api = inject(Api);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly status = resource({ loader: () => this.api.setupStatus() });
  protected readonly code = signal('');
  protected readonly name = signal('Min PC');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  /** The address the passkey will be bound to. */
  protected readonly address = location.host;
  /** True when the passkey would only work on this machine. */
  protected readonly onlyHere = location.hostname === 'localhost';

  /** Registers the passkey and opens the inbox. */
  protected async register(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.session.finishSetup(this.code(), this.name());
      await this.router.navigateByUrl('/');
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }
}
