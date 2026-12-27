/** @file A field for files that also takes them by drag and drop. */
import { Component, computed, input, output, signal } from '@angular/core';
import { UploadLimits } from '../core/models';
import { sizeText } from '../core/texts';

/**
 * Finds out why some files cannot be sent. The API checks the same again, and also looks at the content.
 *
 * @param files - the chosen files
 * @param limits - the limits from the API
 * @returns a sentence about the first problem, or null
 */
export function refusal(files: File[], limits: UploadLimits): string | null {
  if (files.length > limits.maxFiles) return `Velg høyst ${limits.maxFiles} filer om gangen.`;
  for (const file of files) {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!limits.extensions.includes(extension)) return `«${file.name}» har et format som ikke tas imot.`;
    if (file.size > limits.maxFileBytes)
      return `«${file.name}» er større enn ${sizeText(limits.maxFileBytes)}.`;
    if (!file.size) return `«${file.name}» er tom.`;
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  return total > limits.maxTotalBytes
    ? `Filene er større enn ${sizeText(limits.maxTotalBytes)} til sammen.`
    : null;
}

/** The field. It checks the files, and hands them on when they are all right. */
@Component({
  selector: 'b3d-drop-zone',
  template: `
    <label
      [class.over]="over()"
      (dragover)="drag($event, true)"
      (dragleave)="drag($event, false)"
      (drop)="drop($event)"
    >
      <span>{{ busy() ? 'Laster opp …' : 'Dra filer hit, eller trykk for å velge' }}</span>
      <small
        >Høyst {{ limits().maxFiles }} filer, {{ size() }} hver. Bilder, PDF, dokumenter, lyd og video.</small
      >
      <input
        type="file"
        multiple
        [accept]="limits().extensions.join()"
        [disabled]="busy()"
        (change)="choose($event)"
      />
    </label>
    @if (problem(); as text) {
      <p class="error" role="alert">{{ text }}</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 10px;
    }
    label {
      position: relative;
      justify-items: center;
      text-align: center;
      padding: 20px 16px;
      border: 2px dashed var(--edge);
      border-radius: 10px;
      cursor: pointer;
    }
    label:hover,
    label.over {
      border-color: var(--accent);
      background: var(--tint);
    }
    label:focus-within {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
    input {
      position: absolute;
      inset: 0;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }
  `,
})
export class DropZone {
  /** The limits from the API. */
  readonly limits = input.required<UploadLimits>();
  /** True while files are being sent. */
  readonly busy = input(false);
  /** Files that passed the check. */
  readonly files = output<File[]>();

  protected readonly over = signal(false);
  protected readonly problem = signal<string | null>(null);
  protected readonly size = computed(() => sizeText(this.limits().maxFileBytes));

  /** Shows that files can be dropped here. */
  protected drag(event: DragEvent, over: boolean): void {
    event.preventDefault();
    this.over.set(over);
  }

  /** Takes dropped files. */
  protected drop(event: DragEvent): void {
    this.drag(event, false);
    if (!this.busy()) this.take([...(event.dataTransfer?.files ?? [])]);
  }

  /** Takes chosen files. */
  protected choose(event: Event): void {
    const field = event.target as HTMLInputElement;
    this.take([...(field.files ?? [])]);
    field.value = '';
  }

  private take(files: File[]): void {
    if (!files.length) return;
    this.problem.set(refusal(files, this.limits()));
    if (!this.problem()) this.files.emit(files);
  }
}
