/** @file The step of setup where the database is chosen. */
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../core/api';
import { DatabaseDetails } from '../../core/models';
import { errorText } from '../../core/texts';

/** Asks for the MySQL details, tries them, and saves them. The API makes the tables. */
@Component({
  selector: 'b3d-database-step',
  imports: [FormsModule],
  templateUrl: './database-step.html',
  styles: `
    .two {
      display: grid;
      grid-template-columns: 1fr 110px;
      gap: 12px;
    }
  `,
})
export class DatabaseStep {
  private readonly api = inject(Api);

  /** The code from the server, when it is needed. */
  readonly code = input('');
  /** The database is saved and ready. */
  readonly saved = output<void>();

  protected readonly details = {
    host: 'localhost',
    port: 3306,
    database: 'borre3d',
    userName: '',
    password: '',
    adminUserName: '',
    adminPassword: '',
  };
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly version = signal<string | null>(null);

  /** Tries the details without saving. */
  protected test(): Promise<void> {
    return this.run(async (details) => this.version.set((await this.api.testDatabase(details)).version));
  }

  /** Makes the tables, saves the details and goes on. */
  protected save(): Promise<void> {
    return this.run(async (details) => {
      await this.api.saveDatabase(details);
      this.saved.emit();
    });
  }

  private async run(work: (details: DatabaseDetails) => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    this.version.set(null);
    const { adminUserName, adminPassword, ...own } = this.details;
    const admin = { adminUserName: adminUserName || null, adminPassword: adminPassword || null };
    try {
      await work({ ...own, port: Number(own.port) || 0, ...admin, code: this.code() });
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }
}
