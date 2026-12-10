const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/** Compute lowercase hexadecimal SHA-256 digest via standard Web Crypto API. */
export async function sha256Hex(data: Uint8Array): Promise<string> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

async function readStreamToUint8Array(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/** Gzip-compress a UTF-8 string using the standard Web Streams CompressionStream API. */
export async function gzipUtf8(
  text: string,
): Promise<{ rawBytes: number; gzipped: Uint8Array; sha256: string }> {
  const raw = textEncoder.encode(text);
  const sha256 = await sha256Hex(raw);
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  const writePromise = writer.write(raw).then(() => writer.close());
  const readPromise = readStreamToUint8Array(cs.readable as ReadableStream<Uint8Array>);
  const [, gzipped] = await Promise.all([writePromise, readPromise]);
  return { rawBytes: raw.byteLength, gzipped, sha256 };
}

/** Decompress a gzip byte array or stream back into a UTF-8 string. */
export async function gunzipToUtf8(
  input: ReadableStream<Uint8Array> | Uint8Array | ArrayBuffer,
): Promise<string> {
  const ds = new DecompressionStream('gzip');
  let readable: ReadableStream<Uint8Array>;
  if (input instanceof ReadableStream) {
    readable = input.pipeThrough(ds as TransformStream<Uint8Array, Uint8Array>);
  } else {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const writer = ds.writable.getWriter();
    const writePromise = writer.write(bytes).then(() => writer.close());
    const readPromise = readStreamToUint8Array(ds.readable as ReadableStream<Uint8Array>);
    const [, raw] = await Promise.all([writePromise, readPromise]);
    return textDecoder.decode(raw);
  }
  const raw = await readStreamToUint8Array(readable);
  return textDecoder.decode(raw);
}
