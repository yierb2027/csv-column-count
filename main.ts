import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
const text = readFileSync(inputDir + "/" + inputName, "utf8");
const lines = text.split("\n");
if (text.endsWith("\n")) lines.pop();
const counts = lines.map((line) => {
  let fields = 1;
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') {
      if (quoted && line[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (line[i] === "," && !quoted) fields++;
  }
  return String(fields);
});
const answer = text === "" ? "" : counts.join("\n") + "\n";
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + inputName.replace(/\.in$/, ".out"), answer);
