// One-off helper: pulls the resort's existing photos from the old Wix site,
// downscales them, and stores them under src/assets/photos with readable names.
// Astro then generates responsive WebP/AVIF variants at build time.
//
//   npm run fetch-images          (skips files that already exist)
//   npm run fetch-images -- --force

import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const [major] = process.versions.node.split('.').map(Number);
if (major < 22) {
  console.error(`Node ${process.versions.node} is too old. This project needs Node 22 or newer (see README).`);
  process.exit(1);
}
const { default: sharp } = await import('sharp');

const OUT = path.resolve('src/assets/photos');
// Wix's media CDN. Some networks reset connections to static.wixstatic.com by
// hostname, so fall back to the CloudFront distribution that serves the same files.
const HOSTS = ['https://static.wixstatic.com/media/', 'https://d1cq301dpr7fww.cloudfront.net/media/'];
const MAX_EDGE = 2400;
const force = process.argv.includes('--force');

const photos = {
  // General / grounds
  'home-1': 'd2a6a0_8003b3b395a94af7a1c9bfce3bdb75e2~mv2.jpg',
  'home-4': 'd2a6a0_36e60af4ef494d4fb222ac7dbd647a71~mv2.jpg',
  'home-5': 'd2a6a0_e7873f151cda4338b81bbca7ca1f21cb~mv2_d_3648_2736_s_4_2.jpg',
  'home-6': 'd2a6a0_0f0ed033ec5b4eaa819ec8fbb382f127~mv2_d_4032_3024_s_4_2.jpg',
  'resort-map': 'd2a6a0_a221d171323e41a7b09027d9181d81f8~mv2.jpg',

  // Cottages 1-12
  'cottage-1-a': 'd2a6a0_8570c4a7eef048d38bd94a28f04046c0.jpg',
  'cottage-1-b': 'd2a6a0_31b2ec0643ea46b0b12ed902b5694f66~mv2_d_3072_2304_s_2.jpg',
  'cottage-1-c': 'd2a6a0_4020cf2bb460441e84d4645d29495bbc~mv2_d_3072_2304_s_2.jpg',
  'cottage-2-a': 'd2a6a0_1d72210e02f746088d9a99dc74a10ff0.jpg',
  'cottage-2-b': 'd2a6a0_fd686eddc63f4a5bb239266b08034120~mv2_d_3072_2304_s_2.jpg',
  'cottage-2-c': 'd2a6a0_4181607532c04b6f92ddddd6719228eb~mv2_d_3072_2304_s_2.jpg',
  'cottage-3-a': 'd2a6a0_80c7c0da79fe4122a5abc48d63cfb390~mv2_d_3008_2000_s_2.jpg',
  'cottage-3-b': 'd2a6a0_941cb4f0d64543618ead752c7c0c6404~mv2_d_3072_2304_s_2.jpg',
  'cottage-3-c': 'd2a6a0_d42cd76fc8eb422697b762d703b04498~mv2_d_3072_2304_s_2.jpg',
  'cottage-4-a': 'd2a6a0_1d7d282cdb5a4e65a119507880dbfc02~mv2_d_3008_2000_s_2.jpg',
  'cottage-4-b': 'd2a6a0_b4a1ca068dbe49aa9dac78f523579938.jpg',
  'cottage-4-c': 'd2a6a0_aef7b560a6104e64b04b4e34b38cf448~mv2_d_3072_2304_s_2.jpg',
  'cottage-5-a': 'd2a6a0_38145605aaab4b15bfb6b66cdf60d56b~mv2_d_3008_2000_s_2.jpg',
  'cottage-5-b': 'd2a6a0_e69a21aafc664bec84cc31bbdb25870c~mv2_d_3072_2304_s_2.jpg',
  'cottage-5-c': 'd2a6a0_86f86a085d84409da8f269bec8b26f07~mv2_d_3072_2304_s_2.jpg',
  'cottage-6-a': 'd2a6a0_a5930255e199481dbe40a1f9a03da10b~mv2_d_3008_2000_s_2.jpg',
  'cottage-6-b': 'd2a6a0_449e7b14def2441590fab399bbb04fdd~mv2_d_3072_2304_s_2.jpg',
  'cottage-6-c': 'd2a6a0_ea802c1cc0954ab7badfcbc5395e496f~mv2_d_3072_2304_s_2.jpg',
  'cottage-7-a': 'd2a6a0_f5d14bbac84c4f1daf6360b7748e63d2~mv2_d_3008_2000_s_2.jpg',
  'cottage-7-b': 'd2a6a0_d36ee1f25c6e43189bba778770569a95.jpg',
  'cottage-7-c': 'd2a6a0_244599f9a2a34e9eb86a9a3f98a8f4f3~mv2_d_3072_2304_s_2.jpg',
  'cottage-8-a': 'd2a6a0_1df1f6b6f98b48689488672a2a17fcbf~mv2_d_3008_2000_s_2.jpg',
  'cottage-8-b': 'd2a6a0_a5095598eae6410a8e54554b60c131ab~mv2_d_3072_2304_s_2.jpg',
  'cottage-8-c': 'd2a6a0_83d82fa7bbfe4ddd9cbb8c4e80408a65~mv2_d_3072_2304_s_2.jpg',
  'cottage-9-a': 'd2a6a0_6ff2f0f24fa4473585521ba5c0009a75~mv2_d_3008_2000_s_2.jpg',
  'cottage-9-b': 'd2a6a0_9280272fba8f4bed95d91076470415c7~mv2_d_3072_2304_s_2.jpg',
  'cottage-9-c': 'd2a6a0_9921b9680ae9403db84502ea02cf7546~mv2_d_3072_2304_s_2.jpg',
  'cottage-10-a': 'd2a6a0_79d0e1fdd5e9424b82ea7127807e5073~mv2_d_3008_2000_s_2.jpg',
  'cottage-10-b': 'd2a6a0_f9fe4ef4029142c79e5c67bc82236ef2~mv2_d_3072_2304_s_2.jpg',
  'cottage-10-c': 'd2a6a0_4a92840785184673bb6b846a9337176f~mv2_d_3072_2304_s_2.jpg',
  'cottage-11-a': 'd2a6a0_f6fa077e109d49758bf098ca1c949d66~mv2_d_3072_2304_s_2.jpg',
  'cottage-11-b': 'd2a6a0_ced464a3234e4a87b570ee9fd3bf0bbf~mv2_d_3072_2304_s_2.jpg',
  'cottage-11-c': 'd2a6a0_0b289d06b8104f59b3423a92773e5114~mv2_d_3072_2304_s_2.jpg',
  'cottage-12-a': 'd2a6a0_902d012308534080913aa97f1fd9db03~mv2_d_3072_2304_s_2.jpg',
  'cottage-12-b': 'd2a6a0_074c407faf0a4505abb70f892ec059c5~mv2_d_3072_2304_s_2.jpg',
  'cottage-12-c': 'd2a6a0_31d3cfa496b74468a7c22da6d4f76d7f~mv2_d_3072_2304_s_2.jpg',

  // Chalets A-D
  'chalet-a-a': 'd2a6a0_5bb4478d617b46bbb0542d348b5212ff.jpg',
  'chalet-a-b': 'd2a6a0_83021d7a735446cb8ea2ed323f66a333~mv2_d_3072_2304_s_2.jpg',
  'chalet-a-c': 'd2a6a0_7f9f792fdf7740039448130b9bb15758~mv2_d_3072_2304_s_2.jpg',
  'chalet-b-a': 'd2a6a0_3d17da66af1240b79a17327bee476147.jpg',
  'chalet-b-b': 'd2a6a0_1bb346c78f724db79aded5e7353ff79d~mv2_d_3072_2304_s_2.jpg',
  'chalet-b-c': 'd2a6a0_bc48a38ee6384c8b9934c5e3543546be~mv2_d_3072_2304_s_2.jpg',
  'chalet-c-a': 'd2a6a0_39bb188912314ce79baab828e987010f.jpg',
  'chalet-c-b': 'd2a6a0_b3052defdee04a65bc4ec874b8f6eb1f~mv2_d_3072_2304_s_2.jpg',
  'chalet-c-c': 'd2a6a0_a5b93ad188484b76b02cf4046dc90c3e~mv2_d_3072_2304_s_2.jpg',
  'chalet-c-d': 'd2a6a0_598ccdd6bd664fc0914abadd30d7f17b~mv2_d_3072_2304_s_2.jpg',
  'chalet-d-a': 'd2a6a0_b1e58cc85b1d4c3ba30d17418ad573be~mv2_d_5152_3864_s_4_2.jpg',
  'chalet-d-b': 'd2a6a0_37d8d30fc81649d189e6ebecd600f40e~mv2_d_5152_3864_s_4_2.jpg',
};

await mkdir(OUT, { recursive: true });

async function download(file) {
  let lastError;
  for (const host of HOSTS) {
    try {
      const res = await fetch(host + file, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(host).host}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const exists = (p) => access(p).then(() => true, () => false);
let ok = 0;
const failed = [];

for (const [name, file] of Object.entries(photos)) {
  const dest = path.join(OUT, `${name}.jpg`);
  if (!force && (await exists(dest))) { ok++; continue; }
  try {
    const buf = await download(file);
    const out = await sharp(buf)
      .rotate() // honour EXIF orientation
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    await writeFile(dest, out);
    ok++;
    console.log(`saved ${name}.jpg`);
  } catch (err) {
    failed.push(name);
    console.error(`failed ${name}: ${err.message}`);
  }
}

console.log(`\n${ok}/${Object.keys(photos).length} photos ready in ${path.relative(process.cwd(), OUT)}`);
if (failed.length) process.exitCode = 1;
