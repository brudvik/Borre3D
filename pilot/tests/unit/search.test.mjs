/**
 * @file Tests the search for houses and places.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSearch, plainText } from '../../src/hud/search-match.js';

const search = createSearch([
  { title: 'Kirken' },
  { title: 'Inne i kirken' },
  { title: 'Borre kirke', address: 'Kirkebakken 1', numbers: ['BORRE-001'] },
  { title: 'Vassbånn, våningshuset', address: 'Kirkebakken 7', numbers: ['BORRE-006'] },
  { title: 'Bolighus', address: 'Kirkebakken 17', numbers: ['HORTEN-107', 'BORRE-107'] },
  { title: 'Kiosken i Åsgårdstrand', address: 'Kirkegata 7', numbers: ['BORRE-017'] },
]);

/** The titles that a search finds. */
const titles = (text) => search(text).map(({ title }) => title);

test('letters can be written in several ways', () => {
  assert.equal(plainText('  Åsgårdstrand,  Kaféen '), 'asgardstrand kafeen');
  assert.equal(plainText('Aasgaardstrand'), plainText('Åsgårdstrand'));
  assert.deepEqual(titles('asgardstrand'), ['Kiosken i Åsgårdstrand']);
});

test('the number of a house finds that house only, also when it is written in short', () => {
  for (const text of ['BORRE-006', 'borre 6', 'borre006'])
    assert.equal(titles(text)[0], 'Vassbånn, våningshuset');
  assert.equal(titles('BORRE-107')[0], 'Bolighus');
});

test('an address finds its own house, and not the one with a longer number', () => {
  assert.deepEqual(titles('kirkebakken 7'), ['Vassbånn, våningshuset']);
});

test('a name that starts with the text comes first', () => {
  assert.equal(titles('kirken')[0], 'Kirken');
  assert.equal(titles('kirk')[0], 'Kirken');
});

test('all words must be there, and an empty text finds nothing', () => {
  assert.deepEqual(titles('kirken fly'), []);
  assert.deepEqual(titles('  '), []);
});
