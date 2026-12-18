// Flatten nested JSON objects into dotted-column CSV, fastest wins.
// Arrays stay as JSON cells; only plain objects earn a dotted column.
import * as fs from 'node:fs';

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function flattenRow(row, registry) {
  const cells = Object.create(null);
  const descend = (node, path) => {
    for (const [key, value] of Object.entries(node)) {
      const column = path === '' ? key : `${path}.${key}`;
      if (isPlainObject(value)) {
        descend(value, column);
      } else {
        registry.add(column);
        cells[column] = value === null
          ? ''
          : Array.isArray(value) ? JSON.stringify(value) : `${value}`;
      }
    }
  };
  descend(row, '');
  return cells;
}

const csvCell = (text) => /[",\r\n]/.test(text)
  ? `"${text.replaceAll('"', '""')}"`
  : text;

const [inputName] = fs.readdirSync('/input');
const records = JSON.parse(fs.readFileSync(`/input/${inputName}`, 'utf8'));
const registry = new Set();
const flattened = records.map((record) => flattenRow(record, registry));
const headings = [...registry].sort();
const outputLines = [headings.map(csvCell).join(',')];
for (const cells of flattened) {
  outputLines.push(headings.map((h) => csvCell(cells[h] ?? '')).join(','));
}
fs.mkdirSync('/output', { recursive: true });
fs.writeFileSync(
  `/output/${inputName.replace(/\.in$/, '.out')}`,
  `${outputLines.join('\n')}\n`,
);
