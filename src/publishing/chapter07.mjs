import { createHash } from 'node:crypto';
import sharp from 'sharp';

export function readingEdition(text) {
  const edits = [
    ['真空、常见伪影与 SEM Agent 自动化控制', '真空与常见伪影'],
    ['，或者准备写一套 **SEM Agent** 去自动控制显微镜', ''],
    ['最后三块拼图', '最后两块拼图'],
    ['，以及**如何把全部七篇的物理规律封装成一套靠谱的 SEM Agent 自动化闭环控制系统**', ''],
    ['（也是 SEM Agent 必须遵守的铁律）', ''],
  ];
  for (const [source, replacement] of edits) {
    if (text.split(source).length !== 2) throw Error('第七篇授权删节与原稿不符');
    text = text.replace(source, replacement);
  }
  return text;
}

const figures = new Map([
  [
    'fig06_05a_hydrocarbon_diffusion_and_adjacent_focus.png',
    {
      hash: '1cb65132e8f04c3de48b7dc25d25606ddbf2a0aa284ea110202656c05cb55162',
      areas: [
        [1310, 317, 690, 37],
        [1468, 936, 378, 29, 1817],
      ],
    },
  ],
  [
    'fig06_05c_artifact_visual_triage.png',
    {
      hash: '32864f24fa128772407c3858e58f2c2efe182f95baf30c49e8c5ecdeef1b7a61',
      areas: [[1594, 1260, 380, 58, 1947]],
    },
  ],
]);
export async function publishedImage(name, buffer) {
  const spec = figures.get(name);
  if (!spec) return buffer;
  if (createHash('sha256').update(buffer).digest('hex') !== spec.hash)
    throw Error('请复核第七篇配图删节 ' + name);
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const [left, top, width, height, punctuation] of spec.areas) {
    for (let row = top; row < top + height; row++) {
      const start = 4 * (row * info.width + left);
      const color = 4 * ((top - 2) * info.width + left);
      const retained = punctuation
        ? Buffer.from(data.subarray(start + 4 * (punctuation - left), start + width * 4))
        : null;
      data.fill(data.subarray(color, color + 4), start, start + width * 4);
      if (retained) retained.copy(data, start);
    }
  }
  return sharp(data, { raw: info }).png().toBuffer();
}
