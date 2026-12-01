// Split a tall screenshot into viewport-sized chunks for review: node scripts/crop.mjs file.png [chunkHeight]
import sharp from 'sharp';
const [file, h = '1400'] = process.argv.slice(2);
const img = sharp(file); const { width, height } = await img.metadata();
const ch = Number(h); let i = 0;
for (let top = 0; top < height; top += ch) {
  const out = file.replace(/\.png$/, `.part${i++}.png`);
  await sharp(file).extract({ left: 0, top, width, height: Math.min(ch, height - top) }).toFile(out);
  console.log(out);
}
