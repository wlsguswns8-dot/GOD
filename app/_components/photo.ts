import { PHOTO_MAX_BYTES, PHOTO_MAX_SIDE, THUMB_MAX_BYTES, THUMB_SIDE } from "../board";

const QUALITIES = [0.75, 0.65, 0.55, 0.45, 0.35];

function toJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("jpeg"))), "image/jpeg", quality),
  );
}

/** 화질을 조금씩 낮춰 가며 한도 안에 들어오는 JPEG 를 만든다. */
async function fit(canvas: HTMLCanvasElement, maxBytes: number) {
  for (const q of QUALITIES) {
    const blob = await toJpeg(canvas, q);
    if (blob.size <= maxBytes) return blob;
  }
  throw new Error("too big");
}

function draw(img: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return canvas;
}

/**
 * 올릴 사진을 준비한다. 원본은 긴 변 900px, 목록용은 가운데를 잘라 360px 정사각형으로 만든다.
 * DB 에 저장하므로 용량을 최대한 줄인다.
 */
export async function preparePhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth;
    const h = img.naturalHeight;

    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(w, h));
    const photo = await fit(draw(img, 0, 0, w, h, Math.round(w * scale), Math.round(h * scale)), PHOTO_MAX_BYTES);

    const side = Math.min(w, h);
    const thumbSide = Math.min(THUMB_SIDE, side);
    const thumb = await fit(
      draw(img, (w - side) / 2, (h - side) / 2, side, side, thumbSide, thumbSide),
      THUMB_MAX_BYTES,
    );
    return { photo, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}
