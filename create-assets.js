const fs = require('fs');
const z = require('zlib');

function createPNG(w, h, r, g, b) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    const off = y * (1 + w * 3);
    raw[off] = 0; // filter none
    for (let x = 0; x < w; x++) {
      raw[off + 1 + x * 3] = r;
      raw[off + 1 + x * 3 + 1] = g;
      raw[off + 1 + x * 3 + 2] = b;
    }
  }
  
  const deflated = z.deflateSync(raw);
  
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type);
    const body = Buffer.concat([t, data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(z.crc32(body) >>> 0, 0);
    return Buffer.concat([len, body, crc]);
  }
  
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflated),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

fs.mkdirSync('assets', { recursive: true });
fs.writeFileSync('assets/icon.png', createPNG(1024, 1024, 108, 99, 255));
fs.writeFileSync('assets/splash.png', createPNG(1024, 1024, 108, 99, 255));
fs.writeFileSync('assets/adaptive-icon.png', createPNG(1024, 1024, 108, 99, 255));
fs.writeFileSync('assets/favicon.png', createPNG(48, 48, 108, 99, 255));
console.log('All assets created successfully!');
