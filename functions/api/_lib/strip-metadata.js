function stripJpeg(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Uint8Array(bytes.length);
  out[0] = 0xFF; out[1] = 0xD8;
  let writeOffset = 2;
  let offset = 2;
  while (offset < bytes.length - 1) {
    if (bytes[offset] !== 0xFF) break;
    const marker = bytes[offset + 1];

    if (marker === 0xD9) {
      out[writeOffset++] = 0xFF; out[writeOffset++] = 0xD9;
      offset += 2;
      break;
    }
    if (marker === 0xDA) {
      const rest = bytes.subarray(offset);
      out.set(rest, writeOffset);
      writeOffset += rest.length;
      break;
    }
    if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
      out[writeOffset++] = 0xFF; out[writeOffset++] = marker;
      offset += 2;
      continue;
    }

    const length = view.getUint16(offset + 2);
    const segmentEnd = offset + 2 + length;
    const isMetadata = marker === 0xE1 || marker === 0xED || marker === 0xFE; // APP1 (EXIF/XMP), APP13 (IPTC), COM
    if (!isMetadata) {
      const segment = bytes.subarray(offset, segmentEnd);
      out.set(segment, writeOffset);
      writeOffset += segment.length;
    }
    offset = segmentEnd;
  }
  return out.subarray(0, writeOffset);
}

function stripPng(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Uint8Array(bytes.length);
  out.set(bytes.subarray(0, 8), 0);
  let writeOffset = 8;
  let offset = 8;
  const metadataTypes = new Set(["eXIf", "tEXt", "iTXt", "zTXt"]);
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    const chunkEnd = offset + 12 + length;
    if (!metadataTypes.has(type)) {
      const chunk = bytes.subarray(offset, chunkEnd);
      out.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }
    offset = chunkEnd;
    if (type === "IEND") break;
  }
  return out.subarray(0, writeOffset);
}

function stripWebp(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Uint8Array(bytes.length);
  out.set(bytes.subarray(0, 12), 0);
  let writeOffset = 12;
  let offset = 12;
  const metadataFourCC = new Set(["EXIF", "XMP "]);
  while (offset + 8 <= bytes.length) {
    const fourCC = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
    const size = view.getUint32(offset + 4, true);
    const chunkEnd = Math.min(offset + 8 + size + (size % 2), bytes.length);
    if (!metadataFourCC.has(fourCC)) {
      const chunk = bytes.subarray(offset, chunkEnd);
      out.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }
    offset = chunkEnd;
  }
  const result = out.subarray(0, writeOffset);
  const resultView = new DataView(result.buffer, result.byteOffset, result.byteLength);
  resultView.setUint32(4, result.length - 8, true);
  return result;
}

export function stripMetadata(bytes, mime) {
  if (mime === "image/jpeg") return stripJpeg(bytes);
  if (mime === "image/png") return stripPng(bytes);
  if (mime === "image/webp") return stripWebp(bytes);
  throw new Error("unsupported mime for metadata stripping: " + mime);
}
