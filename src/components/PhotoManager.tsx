"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { addWorkPhoto, deleteWorkPhoto, removeAvatar, uploadAvatar, type PhotoResult } from "@/actions/photos";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { CAPTION_MAX, MAX_WORK_PHOTOS } from "@/lib/images";

/**
 * Shrinks a photo in the browser before upload: a centred square for profile
 * photos, or a max-size frame for work photos. Encodes as WebP (JPEG fallback).
 */
async function resize(file: File, opts: { square?: number; maxSide?: number; quality: number }): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("That file couldn't be read as a photo. Try a JPEG or PNG.");
  });
  let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height, w: number, h: number;
  if (opts.square) {
    const side = Math.min(bitmap.width, bitmap.height);
    sx = (bitmap.width - side) / 2;
    sy = (bitmap.height - side) / 2;
    sw = sh = side;
    w = h = Math.min(opts.square, side);
  } else {
    const scale = Math.min(1, opts.maxSide! / Math.max(bitmap.width, bitmap.height));
    w = Math.round(bitmap.width * scale);
    h = Math.round(bitmap.height * scale);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, w, h);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, opts.quality));
  const webp = await encode("image/webp");
  const blob = webp && webp.type === "image/webp" ? webp : await encode("image/jpeg");
  if (!blob) throw new Error("Couldn't process that photo.");
  return blob;
}

type Photo = { id: string; caption: string };

export function PhotoManager({ userId, name, avatarVersion, photos }: { userId: string; name: string; avatarVersion: number; photos: Photo[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [caption, setCaption] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const run = (task: () => Promise<PhotoResult>) =>
    start(async () => {
      setError(undefined);
      try {
        const result = await task();
        if (result.error) setError(result.error);
        else router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      }
    });

  const upload = (file: File | undefined, kind: "avatar" | "work") => {
    if (!file) return;
    run(async () => {
      const blob = await resize(file, kind === "avatar" ? { square: 320, quality: 0.85 } : { maxSide: 1280, quality: 0.8 });
      const fd = new FormData();
      fd.append("photo", blob, kind === "avatar" ? "avatar" : "photo");
      if (kind === "work") fd.append("caption", caption);
      const result = kind === "avatar" ? await uploadAvatar(fd) : await addWorkPhoto(fd);
      if (!result.error && kind === "work") setCaption("");
      return result;
    });
  };

  return (
    <section id="photos" className="rounded-[var(--radius-panel)] border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Photos</h2>
      <p className="mt-1 text-sm text-muted">A clear profile photo and a few pictures of your work help people trust you.</p>
      {error && (
        <p role="alert" className="mt-3 rounded-[var(--radius-field)] bg-chili-50 px-3 py-2 text-sm text-chili-500">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Avatar name={name} userId={userId} version={avatarVersion} size="xl" />
        <div className="flex flex-wrap gap-2">
          <input ref={avatarInput} type="file" accept="image/*" className="hidden" onChange={(e) => (upload(e.target.files?.[0], "avatar"), (e.target.value = ""))} />
          <Button type="button" variant="secondary" disabled={pending} onClick={() => avatarInput.current?.click()}>
            <Camera className="size-4" /> {avatarVersion > 0 ? "Change profile photo" : "Add profile photo"}
          </Button>
          {avatarVersion > 0 && (
            <Button type="button" variant="ghost" disabled={pending} onClick={() => run(removeAvatar)}>
              Remove
            </Button>
          )}
        </div>
      </div>

      <h3 className="mt-7 font-semibold">
        Work photos <span className="text-sm font-normal text-muted">({photos.length}/{MAX_WORK_PHOTOS})</span>
      </h3>
      <p className="text-sm text-muted">Show what you do: a stitched blouse, a repaired AC, a cake, a design.</p>
      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((p) => (
            <li key={p.id} className="group relative overflow-hidden rounded-[var(--radius-field)] border border-line">
              <Image src={`/api/photos/${p.id}`} alt={p.caption || "Work photo"} width={240} height={240} unoptimized className="aspect-square w-full object-cover" />
              {p.caption && <p className="truncate px-2 py-1 text-xs text-muted">{p.caption}</p>}
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteWorkPhoto(p.id))}
                aria-label={`Remove photo${p.caption ? `: ${p.caption}` : ""}`}
                className="absolute right-1.5 top-1.5 rounded-full bg-surface/90 p-1.5 text-chili-500 shadow hover:bg-surface"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos.length < MAX_WORK_PHOTOS && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Input
            aria-label="Caption for the next photo (optional)"
            placeholder="Caption (optional), e.g. Bridal blouse with aari work"
            value={caption}
            maxLength={CAPTION_MAX}
            onChange={(e) => setCaption(e.target.value)}
            className="min-w-0 flex-1"
          />
          <input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={(e) => (upload(e.target.files?.[0], "work"), (e.target.value = ""))} />
          <Button type="button" disabled={pending} onClick={() => photoInput.current?.click()}>
            <ImagePlus className="size-4" /> {pending ? "Uploading…" : "Add work photo"}
          </Button>
        </div>
      )}
    </section>
  );
}
