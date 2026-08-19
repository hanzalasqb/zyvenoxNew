import { FileImage, RefreshCw, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaLibrary() {
  const [search, setSearch] = useState("");
  const utils = trpc.useUtils();
  const { data: media = [], isLoading, error } = trpc.admin.mediaLibrary.useQuery(undefined, { staleTime: 15_000 });
  const remove = trpc.admin.deleteMedia.useMutation({
    onSuccess: () => void utils.admin.mediaLibrary.invalidate(),
  });
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return needle ? media.filter((item) => `${item.filename} ${item.mimeType}`.toLowerCase().includes(needle)) : media;
  }, [media, search]);

  function deleteFile(filename: string) {
    if (!window.confirm(`Delete ${filename}? Any page that references this image will show a missing-media placeholder.`)) return;
    remove.mutate({ filename });
  }

  return (
    <section className="admin-media-library">
      <div className="media-library-toolbar">
        <div>
          <span className="eyebrow">Local storage / {media.length} files</span>
          <h2>Media library</h2>
          <p>Browse the images uploaded from your laptop. Files are stored on this server and served through the local media route.</p>
        </div>
        <button type="button" className="button button-ghost" onClick={() => void utils.admin.mediaLibrary.invalidate()} disabled={isLoading}><RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />Refresh</button>
      </div>
      <label className="media-library-search"><Search size={16} /><span className="sr-only">Search media files</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search filename or file type" /></label>
      {error && <div className="form-error">Unable to load the local media library. Please refresh and try again.</div>}
      {isLoading ? <div className="admin-empty">Reading local media files…</div> : filtered.length === 0 ? <div className="admin-empty"><FileImage size={26} /><p>{media.length === 0 ? "No local media has been uploaded yet." : "No files match your search."}</p><small>Use the upload zones in Projects, Portfolio, or Team profiles to add images.</small></div> : (
        <div className="media-library-grid">
          {filtered.map((item) => (
            <article key={item.filename} className="media-library-card">
              <div className="media-library-preview"><img src={item.url} alt={item.filename} loading="lazy" /></div>
              <div className="media-library-card-body">
                <strong title={item.filename}>{item.filename}</strong>
                <span>{item.mimeType} · {formatBytes(item.size)}</span>
                <time dateTime={item.modifiedAt}>Updated {new Date(item.modifiedAt).toLocaleDateString()}</time>
              </div>
              <button type="button" className="media-delete-button" onClick={() => deleteFile(item.filename)} disabled={remove.isPending} aria-label={`Delete ${item.filename}`}><Trash2 size={15} />Delete</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
