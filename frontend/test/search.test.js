import assert from 'node:assert/strict';
import test from 'node:test';
import { getListingSearchScore } from '../src/search.js';

test('matches words from listing fields without case sensitivity', () => {
  assert.ok(getListingSearchScore({ title: 'Campus commuter bicycle' }, 'commuter') > 0);
  assert.equal(getListingSearchScore({ title: 'Campus commuter bicycle' }, 'mountain'), null);
});

test('matches curated campus synonyms in either direction', () => {
  assert.ok(getListingSearchScore({ title: 'Mountain Bicycle' }, 'bike') > 0);
  assert.ok(getListingSearchScore({ title: 'Campus bike' }, 'bicycle') > 0);
  assert.ok(getListingSearchScore({ title: 'Engineering textbook' }, 'book') > 0);
  assert.ok(getListingSearchScore({ title: 'Wireless headset' }, 'headphones') > 0);
});

test('matches all query words in any order and across listing fields', () => {
  assert.ok(getListingSearchScore({
    title: 'Wireless study headphones',
    category: 'electronics',
  }, 'headset wireless') > 0);
  assert.equal(getListingSearchScore({ title: 'Wireless headphones' }, 'wireless bicycle'), null);
});

test('ranks title matches higher than description matches', () => {
  const titleMatch = getListingSearchScore(
    { title: 'Campus bicycle', description: 'Good condition' },
    'bicycle'
  );
  const descriptionMatch = getListingSearchScore(
    { title: 'Campus ride', description: 'A bicycle in good condition' },
    'bicycle'
  );

  assert.ok(titleMatch > descriptionMatch);
});

test('keeps partial-word matching and gives an empty query a neutral score', () => {
  assert.ok(getListingSearchScore({ title: 'Wireless headphones' }, 'head') > 0);
  assert.equal(getListingSearchScore({ title: 'Any listing' }, ''), 0);
});
