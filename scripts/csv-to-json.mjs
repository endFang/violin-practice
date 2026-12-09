import fs from 'node:fs';
import path from 'node:path';

const CATEGORY_MAP = new Map([
  ['repertoire', 'Repertoire'],
  ['etude', 'Etude'],
  ['étude', 'Etude'],
  ['etudes', 'Etude'],
  ['scales', 'Scales'],
  ['scale', 'Scales'],
]);

/** Minimal RFC-4180 CSV parser supporting UTF-8 BOM, quotes, commas, and newlines inside fields. */
function parseCsv(text) {
  const input = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20);
}

/**
 * Validates and normalizes a date string in YYYY, YYYY-MM, or YYYY-MM-DD format
 * (accepting -, /, or . separators from spreadsheets).
 */
function normalizeLearnedDate(raw) {
  if (!raw) return { value: undefined };

  const match = /^(\d{4})(?:[-/.](\d{1,2})(?:[-/.](\d{1,2}))?)?$/.exec(raw);
  if (!match) {
    return {
      error: `invalid learnedDate "${raw}" (use YYYY, YYYY-MM, or YYYY-MM-DD)`,
    };
  }

  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : undefined;
  const day = match[3] ? Number(match[3]) : undefined;

  if (month !== undefined && (month < 1 || month > 12)) {
    return { error: `invalid month in learnedDate "${raw}"` };
  }

  if (day !== undefined && month !== undefined) {
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (day < 1 || day > maxDay) {
      return { error: `invalid day in learnedDate "${raw}"` };
    }
    return {
      value: `${match[1]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    };
  }

  if (month !== undefined) {
    return { value: `${match[1]}-${String(month).padStart(2, '0')}` };
  }

  return { value: match[1] };
}

const inputArg = process.argv[2] || 'practice.csv';
const inputPath = path.resolve(process.cwd(), inputArg);
const outputPath = path.resolve(process.cwd(), 'src/data/practice.json');

if (!fs.existsSync(inputPath)) {
  console.error(`Could not find CSV file: ${inputPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(inputPath, 'utf8');
const rows = parseCsv(raw).filter((r) => r.some((cell) => cell.trim() !== ''));

if (rows.length === 0) {
  fs.writeFileSync(outputPath, '[]\n', 'utf8');
  console.log(`Wrote 0 entries to ${path.relative(process.cwd(), outputPath)}.`);
  process.exit(0);
}

const headers = rows[0].map((h) => h.trim().toLowerCase());
const colIndex = (name) => headers.indexOf(name.toLowerCase());

const idxComposer = colIndex('composer');
const idxBookTitle = colIndex('booktitle');
const idxTitle = colIndex('title');
const idxCategory = colIndex('category');
const idxLearnedDate = colIndex('learneddate') !== -1 ? colIndex('learneddate') : colIndex('learnedyear');
const idxYoutubeUrl = colIndex('youtubeurl');
const idxComment = colIndex('comment');

if (idxComposer === -1 || idxTitle === -1 || idxCategory === -1) {
  console.error(
    'CSV header must include at least: composer, title, category (optional: bookTitle, learnedDate, youtubeUrl, comment).'
  );
  process.exit(1);
}

const entries = [];
const counts = new Map();
const errors = [];

for (let i = 1; i < rows.length; i++) {
  const r = rows[i];
  const lineNum = i + 1;
  const get = (idx) => (idx >= 0 && idx < r.length ? r[idx].trim() : '');

  const composer = get(idxComposer);
  const bookTitle = get(idxBookTitle);
  const title = get(idxTitle);
  const rawCategory = get(idxCategory);
  const rawDate = get(idxLearnedDate);
  const youtubeUrl = get(idxYoutubeUrl);
  const comment = get(idxComment);

  if (!composer || !title) {
    errors.push(`Row ${lineNum}: missing required "composer" or "title".`);
    continue;
  }

  const category = CATEGORY_MAP.get(rawCategory.toLowerCase());
  if (!category) {
    errors.push(
      `Row ${lineNum}: invalid category "${rawCategory}" (use Repertoire, Etude, or Scales).`
    );
    continue;
  }

  const parsedDate = normalizeLearnedDate(rawDate);
  if (parsedDate.error) {
    errors.push(`Row ${lineNum}: ${parsedDate.error}.`);
    continue;
  }

  const prefix = slugify(composer) || 'piece';
  const nextNum = (counts.get(prefix) || 0) + 1;
  counts.set(prefix, nextNum);
  const id = `${prefix}-${String(nextNum).padStart(2, '0')}`;

  entries.push({
    id,
    composer,
    ...(bookTitle ? { bookTitle } : {}),
    title,
    category,
    ...(parsedDate.value !== undefined ? { learnedDate: parsedDate.value } : {}),
    ...(youtubeUrl ? { youtubeUrl } : {}),
    ...(comment ? { comment } : {}),
  });
}

if (errors.length > 0) {
  console.error('Import stopped because of spreadsheet errors:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

fs.writeFileSync(outputPath, JSON.stringify(entries, null, 2) + '\n', 'utf8');
console.log(
  `Successfully generated ${path.relative(process.cwd(), outputPath)} with ${entries.length} ${
    entries.length === 1 ? 'entry' : 'entries'
  }.`
);
