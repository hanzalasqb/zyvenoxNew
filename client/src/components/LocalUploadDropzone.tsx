import React, { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { LOCAL_IMAGE_ACCEPT, localGalleryPaths, localMediaPath, serializeLocalGallery } from "@/lib/media";
import { optimizeImageFile } from "@/lib/imageOptimization";

interface LocalUploadDropzoneProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accept?: string;
  helperText?: string;
  multiple?: boolean;
}

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("The local image could not be read."));
    reader.readAsDataURL(file);
  });
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : "";
}

function validateImage(file: File) {
  const extension = extensionOf(file.name);
  if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(`${file.name} is not a supported image. Use JPG, PNG, WEBP, GIF, or SVG.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`${file.name} is larger than the 25 MB image limit.`);
  }
}

export function LocalUploadDropzone({
  label,
  value,
  onChange,
  accept = LOCAL_IMAGE_ACCEPT,
  helperText,
  multiple = false,
}: LocalUploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = trpc.admin.uploadMedia.useMutation();
  const galleryPaths = multiple ? localGalleryPaths(value) : [];
  const currentPath = multiple ? "" : localMediaPath(value);

  async function uploadFiles(files: File[]) {
    const selectedFiles = multiple ? files : files.slice(0, 1);
    if (selectedFiles.length === 0) return;
    setError(null);
    setProgress(0);
    const uploadedPaths: string[] = [];

    try {
      selectedFiles.forEach(validateImage);
      for (let index = 0; index < selectedFiles.length; index += 1) {
        const sourceFile = selectedFiles[index];
        const ordinal = `${index + 1} of ${selectedFiles.length}`;
        setStatus(`Optimizing ${ordinal}`);
        setProgress(Math.round((index / selectedFiles.length) * 100));
        const optimizedFile = await optimizeImageFile(sourceFile);
        setProgress(Math.round(((index + 0.45) / selectedFiles.length) * 100));
        setStatus(`Uploading ${ordinal}`);
        const fileBase64 = await readFileAsBase64(optimizedFile);
        const stored = await uploadMutation.mutateAsync({ fileName: optimizedFile.name, mimeType: optimizedFile.type, fileBase64 });
        uploadedPaths.push(stored.url);
        setProgress(Math.round(((index + 1) / selectedFiles.length) * 100));
      }

      if (multiple) onChange(serializeLocalGallery([...galleryPaths, ...uploadedPaths]));
      else onChange(uploadedPaths[0] ?? "");
      setStatus(`${uploadedPaths.length} image${uploadedPaths.length === 1 ? "" : "s"} saved locally`);
      window.setTimeout(() => { setProgress(null); setStatus(""); }, 1200);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed. Please try again.");
      setProgress(null);
      setStatus("");
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void uploadFiles(Array.from(event.dataTransfer.files));
  }

  function removePath(pathToRemove: string) {
    if (multiple) onChange(serializeLocalGallery(galleryPaths.filter((path) => path !== pathToRemove)));
    else onChange("");
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono uppercase tracking-wider text-muted-foreground">{label}</label>
      <div
        className={`relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed p-4 text-center transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"}`}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(event) => { void uploadFiles(Array.from(event.target.files ?? [])); event.target.value = ""; }}
        />

        {multiple && galleryPaths.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 text-left sm:grid-cols-3">
            {galleryPaths.map((path, index) => (
              <div key={`${path}-${index}`} className="relative overflow-hidden rounded-md border border-border bg-background p-1">
                <img src={path} alt={`Uploaded gallery image ${index + 1}`} className="h-24 w-full rounded object-cover" />
                <button type="button" className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground" onClick={(event) => { event.stopPropagation(); removePath(path); }} aria-label={`Remove gallery image ${index + 1}`}>
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : currentPath ? (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="flex min-w-0 items-center gap-3">
              <img src={currentPath} alt="Uploaded local image preview" className="h-14 w-14 rounded border border-border object-cover" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">Local image selected</p>
                <p className="flex items-center gap-1 text-[10px] text-emerald-500"><CheckCircle2 size={12} /> Saved on this server</p>
              </div>
            </div>
            <button type="button" className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={(event) => { event.stopPropagation(); removePath(currentPath); }} aria-label="Remove image">
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 py-3">
            <div className="rounded-full bg-primary/10 p-2 text-primary"><Upload size={20} /></div>
            <p className="text-xs font-medium text-foreground">Drag and drop {multiple ? "one or more images" : "an image"} here, or <span className="text-primary underline">browse your laptop</span></p>
            <p className="text-[10px] text-muted-foreground">{helperText ?? "Local image files are compressed and resized before saving. No external URLs or JSON uploads."}</p>
          </div>
        )}

        {progress !== null && (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-background/95 p-2 text-left backdrop-blur-sm">
            <Loader2 size={14} className="animate-spin text-primary" />
            <div className="min-w-0 flex-1"><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} /></div><span className="mt-1 block truncate text-[10px] text-muted-foreground">{status}</span></div>
            <span className="text-[10px] font-mono text-muted-foreground">{progress}%</span>
          </div>
        )}
      </div>
      {error && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle size={12} />{error}</p>}
    </div>
  );
}
