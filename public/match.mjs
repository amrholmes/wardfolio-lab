// Question matching shared by keyword search on the server and highlighting in the browser.
const stopWords = new Set('a an and any are can compare did do does for from has have in is it last me of on or our please show the this to was were what which with would'.split(' '));

const analytes = [
  ['White blood cells', /\b(?:WBCs?|white (?:blood )?cells?)\b/i],
  ['C-reactive protein', /\b(?:CRP|C[ -]reactive protein)\b/i],
  ['Hemoglobin', /\b(?:Hb|Hgb|ha?emoglobin)\b/i],
  ['MCV', /\b(?:MCV|mean corpuscular volume)\b/i],
  ['Creatinine', /\b(?:Cr|creatinine)\b/i],
  ['Sodium', /\b(?:Na|sodium)\b/i],
  ['Potassium', /\bpotassium\b|\bK\+/i],
  ['TSH', /\b(?:TSH|thyroid[ -]stimulating hormone)\b/i],
  ['Free T4', /\b(?:FT4|free (?:T4|thyroxine))\b/i],
];

export function terms(value) {
  return value.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(word => !stopWords.has(word)) ?? [];
}

export function requestedAnalytes(question) {
  return analytes.filter(([, pattern]) => pattern.test(question));
}

// Splits text into { text, match } parts. A part matches when it is a word from the question,
// or the name of an analyte the question asks about under any alias (CRP, C-reactive protein).
// Single characters are left alone: they match too much to be useful to a reader.
export function matchParts(text, question) {
  const words = new Set(terms(question));
  const ranges = [...text.matchAll(/[\p{L}\p{N}]+/gu)]
    .filter(([word]) => word.length > 1 && words.has(word.toLowerCase()))
    .map(found => [found.index, found.index + found[0].length]);
  for (const [label] of requestedAnalytes(question)) {
    for (let at = text.indexOf(label); at > -1; at = text.indexOf(label, at + label.length)) ranges.push([at, at + label.length]);
  }
  ranges.sort((left, right) => left[0] - right[0] || right[1] - left[1]);
  const parts = [];
  let end = 0;
  for (const [from, to] of ranges) {
    if (from < end) continue;
    if (from > end) parts.push({ text: text.slice(end, from), match: false });
    parts.push({ text: text.slice(from, to), match: true });
    end = to;
  }
  if (end < text.length) parts.push({ text: text.slice(end), match: false });
  return parts;
}
