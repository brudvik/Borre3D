/** @file One contribution: what was sent, the files, and what the administrator decides. */
import { Component, effect, inject, input, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { Status } from '../../core/models';
import { KINDS, STATUSES, errorText, sizeText, timeText } from '../../core/texts';
import { DropZone } from '../../shared/drop-zone';

/** Shows a contribution and saves the review. */
@Component({
  selector: 'b3d-contribution',
  imports: [FormsModule, RouterLink, DropZone],
  templateUrl: './contribution.page.html',
  styleUrl: './contribution.page.css',
})
export class ContributionPageView {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  /** The id, from the address. */
  readonly id = input.required<string>();

  protected readonly kinds = KINDS;
  protected readonly statuses = Object.entries(STATUSES) as [Status, string][];
  protected readonly errorText = errorText;
  protected readonly sizeText = sizeText;
  protected readonly timeText = timeText;

  protected readonly item = resource({
    params: () => this.id(),
    loader: ({ params }) => this.api.contribution(params),
  });
  protected readonly limits = resource({ loader: () => this.api.uploadLimits() });
  protected readonly review = signal<{ status: Status; houseId: string; note: string } | null>(null);
  protected readonly busy = signal<'saving' | 'sending' | 'deleting' | null>(null);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly confirming = signal(false);

  constructor() {
    // fills in the form once for each contribution, so that adding files does not undo what is being written
    let filled = '';
    effect(() => {
      const item = this.item.hasValue() ? this.item.value() : null;
      if (!item || item.id === filled) return;
      filled = item.id;
      this.review.set({ status: item.status, houseId: item.houseId ?? '', note: item.note ?? '' });
    });
  }

  /** Changes one field of the review. */
  protected change(part: Partial<{ status: Status; houseId: string; note: string }>): void {
    this.review.update((review) => review && { ...review, ...part });
    this.message.set(null);
  }

  /** Saves the review. */
  protected save(): Promise<void> {
    return this.run('saving', async () => {
      await this.api.review(this.id(), this.review()!);
      this.item.reload();
      this.message.set('Lagret.');
    });
  }

  /** Adds files that were dropped on the page. */
  protected addFiles(files: File[]): Promise<void> {
    return this.run('sending', async () => {
      await this.api.addFiles(this.id(), files);
      this.item.reload();
    });
  }

  /** Deletes the contribution and its files for good. */
  protected remove(): Promise<void> {
    return this.run('deleting', async () => {
      await this.api.deleteContribution(this.id());
      await this.router.navigateByUrl('/');
    });
  }

  private async run(kind: 'saving' | 'sending' | 'deleting', work: () => Promise<void>): Promise<void> {
    this.busy.set(kind);
    this.error.set(null);
    this.message.set(null);
    try {
      await work();
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(null);
    }
  }
}
