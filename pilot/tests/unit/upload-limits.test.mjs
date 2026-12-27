/**
 * @file Tests the check of files in the form, before anything is sent.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sizeText, whyRefused } from '../../src/contribute/upload-limits.js';

const LIMITS = { maxFiles: 2, maxFileBytes: 10, maxTotalBytes: 15, extensions: ['.jpg'] };

test('files within the limits are accepted', () => {
  assert.equal(whyRefused([{ name: 'Hus.JPG', size: 9 }], LIMITS), null);
});

test('other files are refused with a reason', () => {
  const reason = (...files) => whyRefused(files, LIMITS);
  const picture = { name: 'a.jpg', size: 9 };
  assert.match(reason({ name: 'a.exe', size: 1 }), /a\.exe/);
  assert.match(reason({ name: 'a.jpg', size: 0 }), /tom/);
  assert.match(reason({ name: 'a.jpg', size: 11 }), /for stor/);
  assert.match(reason(picture, picture), /til sammen/);
  assert.match(reason(picture, picture, picture), /høyst 2/);
});

test('sizes are written the Norwegian way', () => {
  assert.equal(sizeText(3.4 * 1048576), '3,4 MB');
  assert.equal(sizeText(10), '1 kB');
});
