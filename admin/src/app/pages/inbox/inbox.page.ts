/** @file The inbox: everything visitors have sent in. */
import { Component, computed, inject, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Api, PAGE_SIZE } from '../../core/api';
import { Status } from '../../core/models';
import { KINDS, STATUSES, errorText, timeText } from '../../core/texts';

/** Lists the contributions, newest first, with a filter for status and a search. */
@Component({
  selector: 'b3d-inbox',
  imports: [FormsModule, RouterLink],
  templateUrl: './inbox.page.html',
  styleUrl: './inbox.page.css',
})
export class InboxPage {
  private readonly api = inject(Api);

  protected readonly kinds = KINDS;
  protected readonly statuses = STATUSES;
  protected readonly errorText = errorText;
  protected readonly timeText = timeText;
  protected readonly filters = ['', ...Object.keys(STATUSES)] as (Status | '')[];

  protected readonly status = signal<Status | ''>('');
  protected readonly search = signal('');
  protected readonly page = signal(1);
  protected readonly list = resource({
    params: () => ({ status: this.status(), search: this.search(), page: this.page() }),
    loader: ({ params }) => this.api.contributions(params.status, params.search, params.page),
  });
  /** The last answer. It stays on the page while the next one is loading. */
  protected readonly shown = computed(() => (this.list.hasValue() ? this.list.value() : null));
  protected readonly pages = computed(() => Math.max(1, Math.ceil((this.shown()?.total ?? 0) / PAGE_SIZE)));

  /** The number of contributions behind a filter. */
  protected count(filter: Status | ''): number {
    const counts = this.shown()?.counts ?? {};
    return filter ? (counts[filter] ?? 0) : Object.values(counts).reduce((sum, count) => sum + count, 0);
  }

  /** Tells how many files came with it, as the end of a sentence. */
  protected filesText(count: number): string {
    return count ? `, ${count} ${count === 1 ? 'fil' : 'filer'}` : '';
  }

  /** Changes the filter and starts on the first page. */
  protected show(filter: Status | ''): void {
    this.status.set(filter);
    this.page.set(1);
  }

  /** Searches, from the first page. */
  protected find(text: string): void {
    this.search.set(text);
    this.page.set(1);
  }
}
