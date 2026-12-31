import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/commands/', import.meta.url);
export const items = readdirSync(dir).flatMap(
  (file) => JSON.parse(readFileSync(new URL(file, dir), 'utf8')).items,
);
