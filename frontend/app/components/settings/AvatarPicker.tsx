"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { PersonAvatar } from "../ui/Avatar";
import { Button } from "../ui/Controls";

type AvatarPickerProps = {
  avatarUrl: string | null;              // current avatar from the backend
  initials: string;                      // shown when there is no image
  isUploading?: boolean;                 // true while the parent is uploading
  onFileSelected: (file: File) => void;  // called with the file the user picked
  color?: string;                        // background behind the initials
};

// Round avatar with "Change photo" / "Remove" buttons. It only shows a local
// preview of the picked file and hands the file to the parent; it never uploads.
export default function AvatarPicker({
  avatarUrl,
  initials,
  isUploading = false,
  onFileSelected,
  color = "#f4cd6b",
}: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // A new avatarUrl from the backend replaces the local preview.
  // (Adjusting state during render instead of in an effect avoids an extra render.)
  const [lastAvatarUrl, setLastAvatarUrl] = useState(avatarUrl);
  if (avatarUrl !== lastAvatarUrl) {
    setLastAvatarUrl(avatarUrl);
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

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="relative inline-grid shrink-0">
        <PersonAvatar
          person={{ initials, color }}
          src={previewUrl ?? avatarUrl}
          size="lg"
          className="h-20 w-20 text-2xl"
        />
        {isUploading && (
          <span className="absolute inset-0 grid place-items-center rounded-full bg-ink/40" aria-hidden="true">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
          </span>
        )}
      </span>

      <div>
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => inputRef.current?.click()} disabled={isUploading}>
            {isUploading ? "Uploading..." : "Change photo"}
          </Button>
          <Button variant="outline" disabled title="Coming soon">Remove</Button>
        </div>
        <p className="mt-2 text-sm text-muted">JPG, PNG or WebP, up to 5 MB.</p>
      </div>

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
