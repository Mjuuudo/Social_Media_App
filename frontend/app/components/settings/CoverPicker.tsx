"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Button } from "../ui/Controls";
import Scene from "../ui/Scene";

type CoverPickerProps = {
  coverUrl: string | null;               // current cover from the backend
  isUploading?: boolean;                 // true while the parent is uploading
  onFileSelected: (file: File) => void;  // called with the file the user picked
  onRemove?: () => void;                 // called when "Remove" is clicked
  isRemoving?: boolean;                  // true while the parent is removing the cover
};

// Wide cover banner with "Change cover" / "Remove" buttons. It only shows a local
// preview of the picked file and hands the file to the parent; it never uploads.
export default function CoverPicker({
  coverUrl,
  isUploading = false,
  onFileSelected,
  onRemove,
  isRemoving = false,
}: CoverPickerProps) {
  const busy = isUploading || isRemoving;
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // A new coverUrl from the backend replaces the local preview.
  // (Adjusting state during render instead of in an effect avoids an extra render.)
  const [lastCoverUrl, setLastCoverUrl] = useState(coverUrl);
  if (coverUrl !== lastCoverUrl) {
    setLastCoverUrl(coverUrl);
    setPreviewUrl(null);
  }

  // Revoke each object URL once it is replaced, dropped, or the component unmounts.
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires onChange.
    event.target.value = "";
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
    onFileSelected(file);
  }

  // Priority: local preview → saved cover → placeholder illustration.
  const src = previewUrl ?? coverUrl;

  return (
    <div>
      <div className="relative aspect-[3/1] w-full overflow-hidden rounded-[32px]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- cover images come from external storage
          <img src={src} alt="Cover photo" className="h-full w-full object-cover" />
        ) : (
          <Scene name="mountain" label="Default cover: a snowy mountain" />
        )}
        {busy && (
          <span className="absolute inset-0 grid place-items-center bg-ink/40" aria-hidden="true">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button onClick={() => inputRef.current?.click()} disabled={busy}>
          {isUploading ? "Uploading..." : "Change cover"}
        </Button>
        {/* Enabled only when a handler is passed and there is a saved cover to remove. */}
        <Button
          variant="outline"
          onClick={onRemove}
          disabled={!onRemove || !coverUrl || busy}
          title={!onRemove ? "Coming soon" : !coverUrl ? "No cover to remove" : undefined}
        >
          {isRemoving ? "Removing..." : "Remove"}
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted">JPG, PNG or WebP, up to 5 MB. A wide image (3:1) looks best.</p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}
