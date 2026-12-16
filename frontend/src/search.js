const synonymGroups = [
  ['bike', 'bicycle', 'cycle', 'cycles'],
  ['book', 'books', 'textbook', 'textbooks'],
  ['headphone', 'headphones', 'headset', 'headsets'],
];

const synonymLookup = new Map(
  synonymGroups.flatMap((group) => group.map((term) => [term, group]))
);

const searchFields = [
  ['title', 8],
  ['category', 7],
  ['description', 4],
  ['pickupPoint', 2],
];

function tokenize(value) {
  return String(value ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

export function getListingSearchScore(listing, query) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const fields = searchFields.map(([name, weight]) => {
    const text = String(listing[name] ?? '').toLowerCase();
    return { weight, text, tokens: tokenize(text) };
  });

  let score = 0;

  for (const queryToken of queryTokens) {
    const terms = synonymLookup.get(queryToken) || [queryToken];
    let bestFieldScore = 0;

    for (const field of fields) {
      if (field.tokens.some((token) => terms.includes(token))) {
        bestFieldScore = Math.max(bestFieldScore, field.weight);
      } else if (terms.some((term) => field.text.includes(term))) {
        bestFieldScore = Math.max(bestFieldScore, field.weight - 1);
      }
    }

    if (bestFieldScore === 0) return null;
    score += bestFieldScore;
  }

  const phrase = queryTokens.join(' ');
  const title = tokenize(listing.title).join(' ');
  const description = tokenize(listing.description).join(' ');

  if (title.includes(phrase)) {
    score += 4;
  } else if (description.includes(phrase)) {
    score += 2;
  }

  return score;
}
