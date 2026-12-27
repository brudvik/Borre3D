/** @file Typed calls to the API. */
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  Contribution,
  ContributionPage,
  DatabaseDetails,
  Passkey,
  SetupStatus,
  Status,
  UploadLimits,
} from './models';
import { Json } from './webauthn';

/** The API refuses changes without this header, because another site cannot set it. */
const HEADERS = new HttpHeaders({ 'X-Borre3D-Admin': '1' });

/** Number of lines on a page of the inbox; the same as in the API. */
export const PAGE_SIZE = 25;

/** All calls the admin makes. The session cookie follows by itself. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  setupStatus = () => this.get<SetupStatus>('setup');
  testDatabase = (details: DatabaseDetails) => this.post<{ version: string }>('setup/database/test', details);
  saveDatabase = (details: DatabaseDetails) => this.post<void>('setup/database', details);
  setupPasskeyOptions = (code: string) => this.post<Json>('setup/passkey/options', { code });
  finishSetup = (code: string, name: string, credential: Json) =>
    this.post<void>('setup/passkey', { code, name, credential });

  session = () => this.get<{ setupOpen: boolean; signedIn: boolean }>('auth');
  signInOptions = () => this.post<Json>('auth/options', {});
  signIn = (credential: Json) => this.post<void>('auth/sign-in', { credential });
  signOut = () => this.post<void>('auth/sign-out', {});

  passkeys = () => this.get<Passkey[]>('admin/passkeys');
  passkeyOptions = () => this.post<Json>('admin/passkeys/options', {});
  addPasskey = (name: string, credential: Json) => this.post<void>('admin/passkeys', { name, credential });
  removePasskey = (id: string) => this.delete(`admin/passkeys/${id}`);

  contributions = (status: Status | '', search: string, page: number) =>
    this.get<ContributionPage>('admin/contributions', { status, search, page });
  contribution = (id: string) => this.get<Contribution>(`admin/contributions/${id}`);
  review = (id: string, change: { status: Status; houseId: string; note: string }) =>
    firstValueFrom(this.http.put<void>(`/api/admin/contributions/${id}`, change, { headers: HEADERS }));
  deleteContribution = (id: string) => this.delete(`admin/contributions/${id}`);
  uploadLimits = () => this.get<UploadLimits>('contributions/options');

  /** Adds files to a contribution. The same rules apply as in the form in the model. */
  addFiles(id: string, files: File[]): Promise<void> {
    const form = new FormData();
    for (const file of files) form.append('files', file, file.name);
    return this.post<void>(`admin/contributions/${id}/files`, form);
  }

  private get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
    return firstValueFrom(this.http.get<T>(`/api/${path}`, { params }));
  }

  private post<T>(path: string, body: object): Promise<T> {
    return firstValueFrom(this.http.post<T>(`/api/${path}`, body, { headers: HEADERS }));
  }

  private delete(path: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`/api/${path}`, { headers: HEADERS }));
  }
}
