/** @file The addresses under /admin. */
import { Routes } from '@angular/router';
import { only } from './core/session';

/** Pages are loaded when they are needed. */
export const routes: Routes = [
  {
    path: 'setup',
    title: 'Oppsett – Borre3D',
    canActivate: [only('setup')],
    loadComponent: () => import('./pages/setup/setup.page').then((m) => m.SetupPage),
  },
  {
    path: 'sign-in',
    title: 'Logg inn – Borre3D',
    canActivate: [only('signed-out')],
    loadComponent: () => import('./pages/sign-in/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'unavailable',
    title: 'Borre3D',
    loadComponent: () => import('./pages/sign-in/unavailable.page').then((m) => m.UnavailablePage),
  },
  {
    path: '',
    canActivate: [only('signed-in')],
    loadComponent: () => import('./shared/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        title: 'Innsendinger – Borre3D',
        loadComponent: () => import('./pages/inbox/inbox.page').then((m) => m.InboxPage),
      },
      {
        path: 'contributions/:id',
        title: 'Innsending – Borre3D',
        loadComponent: () =>
          import('./pages/contribution/contribution.page').then((m) => m.ContributionPageView),
      },
      {
        path: 'passkeys',
        title: 'Passnøkler – Borre3D',
        loadComponent: () => import('./pages/passkeys/passkeys.page').then((m) => m.PasskeysPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
