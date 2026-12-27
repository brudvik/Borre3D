/**
 * @file Sends a contribution to the server, and explains what went wrong.
 */

/** What to tell the visitor about each answer from the server. */
const PROBLEMS = {
  'contribution.empty': 'Skriv noe, eller legg ved en fil.',
  'contribution.permission_needed': 'Du må krysse av for at vi kan bruke det du sender.',
  'contribution.too_long': 'Teksten er for lang. Del den gjerne opp i flere innsendinger.',
  'file.too_many': 'Det er for mange filer. Send heller i flere omganger.',
  'file.too_large': 'Filene er for store. Send heller i flere omganger.',
  'file.type_refused': 'En av filene er av en type vi ikke kan ta imot, eller den er skadet.',
  'file.empty': 'En av filene er tom.',
  'file.no_room': 'Det er dessverre ikke plass på serveren akkurat nå. Prøv igjen senere.',
  'request.too_many': 'Du har sendt mye på kort tid. Vent ti minutter og prøv igjen.',
  'database.unavailable':
    'Vi kan ikke ta imot akkurat nå. Prøv igjen om litt. Det du har skrevet, står her fortsatt.',
};

/** When the server gave no reason. */
const UNKNOWN = 'Det gikk ikke å sende. Prøv igjen om litt. Det du har skrevet, står her fortsatt.';

/**
 * Sends the form. XMLHttpRequest is used because `fetch` cannot tell how far an upload has come.
 *
 * @param {FormData} form - text and files
 * @param {function(number): void} onProgress - gets the share that has been sent, from 0 to 1
 * @returns {Promise<?string>} what went wrong, in Norwegian, or null when it arrived
 */
export function sendContribution(form, onProgress) {
  return new Promise((done) => {
    const request = new XMLHttpRequest();
    request.open('POST', '/api/contributions');
    request.responseType = 'json';
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total);
    request.onload = () => {
      if (request.status == 201) return done(null);
      const code = request.status == 413 ? 'file.too_large' : request.response?.code;
      done(PROBLEMS[code] ?? UNKNOWN);
    };
    request.onerror = () => done('Får ikke kontakt med serveren. Sjekk nettforbindelsen og prøv igjen.');
    request.send(form);
  });
}
