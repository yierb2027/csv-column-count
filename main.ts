import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir: string = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Sort so "the first .in file" is deterministic across filesystems.
const inputName: string | undefined = readdirSync(inputDir)
  .sort()
  .find((name) => name.endsWith(".in"));
if (inputName === undefined) {
  throw new Error(`No .in file found in ${inputDir}`);
}

const text: string = readFileSync(join(inputDir, inputName), "utf8");

// Count fields in one CSV line: commas inside quotes are not separators,
// and a doubled quote ("") inside a quoted field is an escaped quote that
// does not toggle the in-quote state. An empty line still has one field.
function countFields(line: string): number {
  let fields = 1;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch: string = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i++; // Skip the escaped quote pair.
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      fields++;
    }
  }
  return fields;
}

// Empty text has no lines; a trailing newline ends the last line instead
// of starting an extra empty one.
function splitLines(value: string): string[] {
  if (value === "") return [];
  const lines: string[] = value.split("\n");
  if (value.endsWith("\n")) lines.pop();
  return lines;
}

const counts: number[] = splitLines(text).map(countFields);
const result: string = counts.map((count) => `${count}\n`).join("");

mkdirSync(outputDir, { recursive: true });
// Replace only the trailing ".in" suffix, not an earlier ".in" in the name.
const outputName: string = `${inputName.slice(0, -".in".length)}.out`;
writeFileSync(join(outputDir, outputName), result, "utf8");
