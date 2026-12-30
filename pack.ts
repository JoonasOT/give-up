import assert from "node:assert";
import { createReadStream, createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { buffer, text } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";
import { createBrotliCompress, createBrotliDecompress } from "node:zlib";

await pipeline(
  createReadStream("rick.frames"),
  createBrotliCompress(),
  createWriteStream(`rick.frames.br`),
);

const encoding: BufferEncoding = "base64";
const encoded = (await buffer(createReadStream("rick.frames.br"))).toString(
  encoding,
);

const out = await text(
  Readable.from(Buffer.from(encoded, encoding)).pipe(createBrotliDecompress()),
);

assert(
  out === (await text(createReadStream("rick.frames"))),
  "The uncompressed result should be same",
);

// This can be copy pasted into index.ts
// console.log(encoded);
