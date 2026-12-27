/** @file The root of the admin. */
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Shows the page that belongs to the address. */
@Component({ selector: 'b3d-root', imports: [RouterOutlet], template: '<router-outlet />' })
export class App {}
