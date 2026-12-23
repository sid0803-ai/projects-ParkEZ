"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";

const MAX_IMAGES = 6;

export default function ImageUploader({ images, onChange }: { images: string[]; onChange: (urls: string[]) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, MAX_IMAGES - images.length)) {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        break;
      }
      urls.push(data.url);
    }
    onChange([...images, ...urls]);
    setUploading(false);
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {images.map((src) => (
          <div key={src} className="relative">
            <img src={src} alt="" className="aspect-square w-full rounded-xl object-cover" />
            <button type="button" aria-label="Remove photo" onClick={() => onChange(images.filter((i) => i !== src))}
              className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-sm text-white">×</button>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-center text-sm text-slate-500 hover:border-brand-400">
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} disabled={uploading} />
            {uploading ? "Uploading…" : <span>📷<br />Add photo</span>}
          </label>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
