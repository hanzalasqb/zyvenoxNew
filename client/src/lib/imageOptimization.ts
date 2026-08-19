const RASTER_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_DIMENSION = 2400;
const WEBP_QUALITY = 0.82;

export function isCompressibleImage(file: Pick<File, "type">) {
  return RASTER_TYPES.has(file.type);
}

export function optimizedFileName(fileName: string, outputType = "image/webp") {
  const extension = outputType === "image/webp" ? ".webp" : ".jpg";
  return fileName.replace(/\.[^.]+$/, "") + extension;
}

type DecodedImage = { source: CanvasImageSource; width: number; height: number; close: () => void };

async function loadBitmap(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => undefined });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The image could not be decoded for optimization."));
    };
    image.src = objectUrl;
  });
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The browser could not compress this image.")), type, quality);
  });
}

export async function optimizeImageFile(file: File): Promise<File> {
  if (!isCompressibleImage(file) || typeof document === "undefined") return file;
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("The browser could not prepare the image canvas.");
  }
  context.drawImage(bitmap.source, 0, 0, width, height);
  bitmap.close();
  const blob = await canvasBlob(canvas, "image/webp", WEBP_QUALITY);
  return new File([blob], optimizedFileName(file.name), { type: "image/webp", lastModified: file.lastModified });
}
