import sharp from "sharp";

export async function getDominantColor(imageUrl: string): Promise<{ r: number; g: number; b: number }> {
  try {
    const res = await fetch(imageUrl);
    const buffer = Buffer.from(await res.arrayBuffer());
    const { dominant } = await sharp(buffer)
      .resize(50, 75) // shrink first — much faster to process
      .stats();
    return dominant;
  } catch {
    return { r: 20, g: 14, b: 31 }; // fallback matches your bg-deep
  }
}