// JSON Cleanup Sprint: One Program, Perfect Output
//
// Reads a JSON array of record objects from stdin, keeps the first record
// for each id, sorts the survivors by ascending numeric id, and writes the
// resulting JSON array to stdout with every field preserved.
//
// Node.js 22, standard library only.
//
// Correctness notes:
// - The first record for an id wins: a single left-to-right pass keeps a
//   record only the first time its id is seen, so later duplicates (which
//   may carry different data) are dropped untouched.
// - Records are kept as the exact objects JSON.parse produced; no field is
//   added, removed, renamed or reordered, so every field is preserved.
// - Ids are safe integers and are compared as numbers, never as strings,
//   so negatives sort numerically (-5 before 0 before 3, not "3" < "-5").
//   The comparator uses relational operators instead of subtraction:
//   subtracting two opposite-sign safe integers can exceed 2^53, while
//   (a > b) - (a < b) is exact for every safe-integer pair.
// - An empty array stays an empty array, and empty or whitespace-only
//   stdin is treated as an empty array rather than a parse error.
//
// Complexity: O(n) to read and deduplicate, O(k log k) to sort the k
// survivors, O(n) memory. Input is gathered as Buffers and concatenated
// once, avoiding repeated string copying on large inputs.

const chunks = [];
process.stdin.on('data', (chunk) => {
  chunks.push(chunk);
});
process.stdin.on('end', () => {
  const text = Buffer.concat(chunks).toString('utf8');
  const records = text.trim() === '' ? [] : JSON.parse(text);

  const seen = new Set();
  const kept = [];
  for (const record of records) {
    const id = record.id;
    if (!seen.has(id)) {
      seen.add(id);
      kept.push(record);
    }
  }

  kept.sort((a, b) => (a.id > b.id) - (a.id < b.id));

  process.stdout.write(JSON.stringify(kept) + '\n');
});
