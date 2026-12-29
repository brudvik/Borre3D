/** @file Norwegian text for the keys and values the API uses. */
import { HttpErrorResponse } from '@angular/common/http';
import { Kind, Status } from './models';
import { PasskeyCancelledError } from './webauthn';

/** Names of the kinds. */
export const KINDS: Record<Kind, string> = {
  information: 'Opplysning',
  correction: 'Retting',
  picture: 'Bilde eller fil',
  memory: 'Minne',
};

/** Names of the statuses, in the order they are used. */
export const STATUSES: Record<Status, string> = {
  new: 'Ny',
  reviewing: 'Til vurdering',
  used: 'Brukt',
  declined: 'Ikke brukt',
};

/** What to tell the administrator about each error. */
const ERRORS: Record<string, string> = {
  'setup.invalid_code': 'Koden er feil. Den står i filen på serveren.',
  'setup.closed': 'Oppsettet er allerede fullført. Last siden på nytt for å logge inn.',
  'database.host_required': 'Skriv inn adressen til MySQL-serveren.',
  'database.port_invalid': 'Porten må være et tall mellom 1 og 65535.',
  'database.name_invalid': 'Databasenavnet kan bare ha bokstaver (a–z), tall og understrek.',
  'database.user_required': 'Skriv inn brukernavnet.',
  'database.unreachable': 'Får ikke kontakt med MySQL. Sjekk adresse og port, og at serveren kjører.',
  'database.access_denied':
    'MySQL godtok ikke brukernavnet eller passordet, eller brukeren har ikke tilgang til databasen.',
  'database.unknown_database':
    'Databasen finnes ikke. Lag den først, eller oppgi en administrator som kan lage den.',
  'database.not_allowed': 'Brukeren har ikke lov til å lage tabeller. Oppgi en administrator under.',
  'database.wrong_version': 'Dette er ikke en MySQL-versjon som støttes. Den må være 5.7 eller nyere.',
  'database.failed': 'MySQL ga en feil. Se loggen på serveren.',
  'database.unavailable': 'Databasen svarer ikke akkurat nå. Prøv igjen om litt.',
  'passkey.expired': 'Det tok for lang tid. Prøv igjen.',
  'passkey.failed': 'Passnøkkelen ble ikke godtatt. Prøv igjen.',
  'passkey.last': 'Den siste passnøkkelen kan ikke fjernes. Legg til en ny først.',
  'passkey.needs_https':
    'Passnøkler virker bare over https, eller på localhost. Åpne siden på den adressen den skal ha.',
  'contribution.not_found': 'Denne innsendingen finnes ikke lenger.',
  'contribution.house_invalid': 'Husnummeret må se slik ut: BORRE-009, HORTEN-001, MOSS-001 eller AASGAARDSTRAND-001.',
  'contribution.too_long': 'Teksten er for lang.',
  'file.none': 'Velg minst én fil.',
  'file.too_many': 'Det er for mange filer på en gang.',
  'file.too_large': 'En av filene er for stor.',
  'file.type_refused':
    'En av filene har et format som ikke tas imot, eller innholdet passer ikke med filnavnet.',
  'file.empty': 'En av filene er tom.',
  'file.no_room': 'Det er for lite plass på serveren.',
  'request.signed_out': 'Du er logget ut. Last siden på nytt.',
  'request.too_many': 'For mange forsøk. Vent et minutt og prøv igjen.',
};

/**
 * Turns anything that was thrown into a sentence.
 *
 * @param error - what was thrown
 * @returns Norwegian text
 */
export function errorText(error: unknown): string {
  if (error instanceof PasskeyCancelledError) return 'Avbrutt. Prøv igjen når du er klar.';
  if (error instanceof DOMException && error.name === 'InvalidStateError') {
    return 'Denne enheten har allerede en passnøkkel her.';
  }
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Får ikke kontakt med serveren.';
    const { code, version } = (error.error ?? {}) as { code?: string; version?: string };
    const text = code && ERRORS[code];
    if (text) return code === 'database.wrong_version' && version ? `${text} Serveren har ${version}.` : text;
  }
  return 'Noe gikk galt. Prøv igjen, og se loggen på serveren hvis det fortsetter.';
}

/**
 * Writes a time the Norwegian way, in the browser's time zone.
 *
 * @param utc - time from the API
 * @returns such as "27. des. 2026, 14:05"
 */
export function timeText(utc: string): string {
  return new Intl.DateTimeFormat('nb', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(utc));
}

/**
 * Writes a file size.
 *
 * @param bytes - the size
 * @returns such as "3,4 MB"
 */
export function sizeText(bytes: number): string {
  const [value, unit] = bytes < 1e6 ? [Math.max(1, Math.round(bytes / 1024)), 'kB'] : [bytes / 1048576, 'MB'];
  return `${value.toLocaleString('nb', { maximumFractionDigits: 1 })} ${unit}`;
}
