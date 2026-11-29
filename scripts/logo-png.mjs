import { deflateSync } from 'node:zlib';
import { markPaths } from './visuals.mjs';

const polygons = markPaths.map((path) => path.split(' ').map((point) => point.split(',').map(Number)));
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value >>> 1 ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});

function chunk(name, data) {
  const type = Buffer.from(name);
  const bytes = Buffer.alloc(data.length + 12);
  bytes.writeUInt32BE(data.length);
  type.copy(bytes, 4);
  data.copy(bytes, 8);
  let crc = 0xffffffff;
  for (const byte of bytes.subarray(4, data.length + 8)) crc = crc >>> 8 ^ crcTable[(crc ^ byte) & 255];
  bytes.writeUInt32BE((crc ^ 0xffffffff) >>> 0, data.length + 8);
  return bytes;
}

function contains(polygon, x, y) {
  let inside = false;
  for (let index = 0, last = polygon.length - 1; index < polygon.length; last = index++) {
    const [ax, ay] = polygon[index];
    const [bx, by] = polygon[last];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function png(width, height, { scale, offsetX = 0, offsetY = 0, backdrop, colors }) {
  const stride = 4 * width + 1;
  const raster = Buffer.alloc(stride * height);
  const samples = [.25, .75];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sampled = 0;
      const sum = [0, 0, 0];
      for (const dy of samples) {
        for (const dx of samples) {
          const markX = (x + dx - offsetX) / scale;
          const markY = (y + dy - offsetY) / scale;
          const index = markX > 5 && markX < 121 && markY > 15 && markY < 51 ?
            polygons.findIndex((polygon) => contains(polygon, markX, markY)) : -1;
          const color = index === -1 ? backdrop : colors[index];
          if (color) {
            sampled++;
            for (let channel = 0; channel < 3; channel++) sum[channel] += color[channel];
          }
        }
      }
      if (sampled) {
        const pixel = y * stride + x * 4 + 1;
        for (let channel = 0; channel < 3; channel++) raster[pixel + channel] = Math.round(sum[channel] / sampled);
        raster[pixel + 3] = Math.round(sampled * 255 / 4);
      }
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raster, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

export function logoPngs() {
  const ink = [21, 31, 41];
  const white = [240, 246, 252];
  return {
    'symbol-1512.png': png(1512, 792, { scale: 12, colors: [ink, ink, [54, 94, 120]] }),
    'profile-icon-1024.png': png(1024, 1024, {
      scale: 6.92, offsetX: 76, offsetY: 276, backdrop: [13, 17, 23], colors: [white, white, [139, 170, 191]],
    }),
  };
}
