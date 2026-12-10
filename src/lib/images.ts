import sharp from "sharp";
import { ALLOWED_SHARP_FORMATS } from "./validation";

export class InvalidImageError extends Error {
  constructor(message = "Imagen inválida") {
    super(message);
    this.name = "InvalidImageError";
  }
}

/**
 * Re-encode any accepted image as WebP, max 1600 px on the long side.
 * Re-encoding strips EXIF metadata and prevents polyglot/HTML payloads.
 */
export async function optimizeImage(input: Buffer): Promise<Buffer> {
  try {
    const image = sharp(input, { failOn: "error" }).rotate();
    const metadata = await image.metadata();

    if (!metadata.format || !ALLOWED_SHARP_FORMATS.has(metadata.format)) {
      throw new InvalidImageError();
    }

    return await image
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
  } catch (error) {
    if (error instanceof InvalidImageError) throw error;
    throw new InvalidImageError();
  }
}
