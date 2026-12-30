import assert from "node:assert";
import { createReadStream, createWriteStream } from "node:fs";
import { compose, Readable, Transform } from "node:stream";
import { buffer, text } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";
import { createBrotliCompress, createBrotliDecompress } from "node:zlib";

const encoding: BufferEncoding = "base64";

const createCompressor = () =>
  compose(
    new Transform({
      transform(chunk: Buffer, _, callback) {
        // The frames included as source code so stripping of carriage return is safe
        callback(null, Buffer.from(chunk.toString().replaceAll("\r", "")));
      },
    }),
    createBrotliCompress(),
  );

const compressed = await buffer(
  compose(createReadStream("rick.frames"), createCompressor()),
);

const encoded = compressed.toString(encoding);

{
  // Validate encoding and decoding logic
  const back = await text(
    Readable.from(Buffer.from(encoded, encoding)).pipe(
      createBrotliDecompress(),
    ),
  );

  assert(
    back === (await text(createReadStream("rick.frames"))).replaceAll("\r", ""),
    "The uncompressed result should be same",
  );

  console.info("Encoding & decoding successful");
}

// This can be copy pasted into index.ts
const encodedContentFile = "rick.frames.encoded";
await pipeline(Readable.from(encoded), createWriteStream(encodedContentFile));
console.info(`Wrote encoded frames to: "${encodedContentFile}"`);
