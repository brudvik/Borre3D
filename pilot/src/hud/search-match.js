/**
 * @file Finds houses and places by what a visitor writes: a name, an address or a number, also when it is only begun.
 */

/** Letters that many write in another way, or do not have on their keyboard. */
const SAME = { æ: 'ae', ø: 'o', å: 'a', ö: 'o', ä: 'ae' };

/**
 * Writes a text the way it is compared: small letters, no accents, and only spaces between the words.
 *
 * @param {string} text - such as «Åsgårdstrand, Kirkebakken 7»
 * @returns {string} such as `asgardstrand kirkebakken 7`
 */
export function plainText(text) {
  return String(text)
    .toLowerCase()
    .replace(/[æøåöä]/g, (letter) => SAME[letter])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('aa', 'a')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * The number of a house, however it is written: `borre 7`, `BORRE-007` or `borre007`.
 *
 * @param {string} text - what the visitor wrote
 * @returns {string} such as `borre 7`, or nothing when it is not a number of a house
 */
function houseNumber(text) {
  const [, area, digits] = /^([a-z]+) ?0*(\d+)$/.exec(plainText(text)) ?? [];
  return area ? `${area} ${digits}` : '';
}

/**
 * How well a word fits a text. The beginning of a word is better than the middle of one.
 *
 * @param {string} word - simplified
 * @param {string} text - simplified
 * @returns {number} 0 when it is not there
 */
function fit(word, text) {
  if (` ${text} `.includes(` ${word} `)) return 4;
  // 7 is not 17, and not 70 either
  if (/^\d+$/.test(word)) return 0;
  if (` ${text}`.includes(` ${word}`)) return 3;
  return word.length > 2 && text.includes(word) ? 1 : 0;
}

/**
 * Which of two equally good hits comes first: along a street by number, and else by name.
 *
 * @param {Object} a - with title and address
 * @param {Object} b - with title and address
 */
function inOrder(a, b) {
  return (
    a.address.localeCompare(b.address, 'nb', { numeric: true }) ||
    a.title.localeCompare(b.title, 'nb', { numeric: true })
  );
}

/**
 * Makes a search in a list.
 *
 * @param {{title: string, address?: string, numbers?: string[]}[]} entries - what can be found
 * @returns {function(string): Object[]} gives the entries that fit, the best first
 */
export function createSearch(entries) {
  const known = entries.map((entry) => ({
    entry,
    title: plainText(entry.title),
    address: plainText(entry.address ?? ''),
    numbers: (entry.numbers ?? []).map(houseNumber),
  }));
  return (text) => {
    const [words, number] = [plainText(text).split(' ').filter(Boolean), houseNumber(text)];
    if (!words.length) return [];
    const points = ({ title, address, numbers }) => {
      if (number && numbers.includes(number)) return 1000;
      const each = words.map((word) => Math.max(fit(word, title) * 3, fit(word, address) * 2));
      if (each.includes(0)) return 0;
      const whole = words.join(' ');
      return each.reduce((sum, one) => sum + one, 0) / words.length + (title.startsWith(whole) ? 6 : 0);
    };
    return known
      .map((one) => ({ ...one, points: points(one) }))
      .filter((one) => one.points)
      .sort((a, b) => b.points - a.points || inOrder(a, b))
      .map(({ entry }) => entry);
  };
}
