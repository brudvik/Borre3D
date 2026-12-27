/**
 * @file Asks the server whether it takes contributions, and what the limits are.
 */

/** The limits from the server, or null when nothing can be sent in. */
export let uploadLimits = null;

/**
 * Asks the server. The model also works as a single file on a disk, or on a server without the API; there is nowhere
 * to send anything then, and the form stays hidden.
 *
 * @returns {Promise<boolean>} true if the form can be used
 */
export async function loadUploadLimits() {
  if (!location.protocol.startsWith('http')) return false;
  try {
    const answer = await fetch('/api/contributions/options');
    if (!answer.ok) return false;
    const limits = await answer.json();
    if (Array.isArray(limits.extensions)) uploadLimits = limits;
  } catch {
    // no API here
  }
  return !!uploadLimits;
}

/**
 * Writes a file size the Norwegian way.
 *
 * @param {number} bytes - the size
 * @returns {string} such as "3,4 MB"
 */
export function sizeText(bytes) {
  if (bytes < 1e6) return Math.max(1, Math.round(bytes / 1024)) + ' kB';
  return (bytes / 1048576).toLocaleString('nb', { maximumFractionDigits: 1 }) + ' MB';
}

/**
 * Finds out why a set of files cannot be sent. The server checks the same again, and also looks at the content.
 *
 * @param {File[]} files - all the files
 * @param {Object} limits - the limits from the server
 * @returns {?string} a sentence for the visitor, or null when all is well
 */
export function whyRefused(files, limits) {
  if (files.length > limits.maxFiles) return `Du kan sende høyst ${limits.maxFiles} filer om gangen.`;
  for (const file of files) {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!limits.extensions.includes(extension)) return `Vi kan dessverre ikke ta imot «${file.name}».`;
    if (!file.size) return `«${file.name}» er tom.`;
    if (file.size > limits.maxFileBytes)
      return `«${file.name}» er for stor. Grensen er ${sizeText(limits.maxFileBytes)}.`;
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > limits.maxTotalBytes)
    return `Filene er for store til sammen. Grensen er ${sizeText(limits.maxTotalBytes)}. Send dem i flere omganger.`;
  return null;
}
