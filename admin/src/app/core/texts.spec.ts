/** @file Tests that errors become sentences. */
import { HttpErrorResponse } from '@angular/common/http';
import { errorText, sizeText } from './texts';

describe('errorText', () => {
  const answer = (error: object) => errorText(new HttpErrorResponse({ status: 400, error }));
  it('explains a known key', () => expect(answer({ code: 'passkey.last' })).toContain('siste'));
  it('names the MySQL version that was found', () =>
    expect(answer({ code: 'database.wrong_version', version: '5.6.51' })).toContain('5.6.51'));
  it('never shows an unknown key', () => expect(answer({ code: 'x.y' })).not.toContain('x.y'));
});

describe('sizeText', () => {
  it('uses the Norwegian comma', () => expect(sizeText(3.4 * 1048576)).toBe('3,4 MB'));
});
