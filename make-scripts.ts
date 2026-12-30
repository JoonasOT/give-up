import { createReadStream, createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { text } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";

const js = (await text(createReadStream("index.ts")))
  .replaceAll('"', "'") // Make all quotes use single quotes
  .replaceAll(/\r?\n/g, "") // Oneline
  .replaceAll(/\s\s+/g, ""); // Remove extra spaces

const script = ['node -e "', ...js, '"'];

await Promise.allSettled(
  ["ps1", "sh"].map(async (extension) => {
    const file = `gen/give-up.${extension}`;
    await pipeline(Readable.from(script), createWriteStream(file));
    return console.info(`Generated script ${file}`);
  }),
);

console.log();
