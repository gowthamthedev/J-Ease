"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { AVATAR_MAX_BYTES, CAPTION_MAX, MAX_WORK_PHOTOS, PHOTO_MAX_BYTES, checkImage } from "@/lib/images";
import { clientIp, hit, waitMessage } from "@/lib/rateLimit";
import { requireActionUser } from "@/lib/session";

export type PhotoResult = { error?: string; ok?: boolean };

async function readUpload(formData: FormData, maxBytes: number) {
  const file = formData.get("photo");
  if (!(file instanceof File)) return { ok: false as const, error: "Choose a photo first." };
  return checkImage(new Uint8Array(await file.arrayBuffer()), maxBytes);
}

function refresh(userId: string) {
  revalidatePath(`/providers/${userId}`);
  revalidatePath("/profile/edit");
  revalidatePath("/", "layout");
}

async function limited(userId: string) {
  return hit(`photo:${userId}`, 30, 60 * 60_000) || hit(`photo-ip:${await clientIp()}`, 60, 60 * 60_000);
}

export async function uploadAvatar(formData: FormData): Promise<PhotoResult> {
  const user = await requireActionUser();
  const wait = await limited(user.id);
  if (wait) return { error: waitMessage(wait) };
  const image = await readUpload(formData, AVATAR_MAX_BYTES);
  if (!image.ok) return { error: image.error };

  const data = Buffer.from(image.bytes);
  await db.$transaction([
    db.avatar.upsert({ where: { userId: user.id }, create: { userId: user.id, data, type: image.type }, update: { data, type: image.type } }),
    db.user.update({ where: { id: user.id }, data: { avatarVersion: { increment: 1 } } }),
  ]);
  refresh(user.id);
  return { ok: true };
}

export async function removeAvatar(): Promise<PhotoResult> {
  const user = await requireActionUser();
  await db.$transaction([
    db.avatar.deleteMany({ where: { userId: user.id } }),
    db.user.update({ where: { id: user.id }, data: { avatarVersion: 0 } }),
  ]);
  refresh(user.id);
  return { ok: true };
}

export async function addWorkPhoto(formData: FormData): Promise<PhotoResult> {
  const user = await requireActionUser();
  const wait = await limited(user.id);
  if (wait) return { error: waitMessage(wait) };
  if ((await db.workPhoto.count({ where: { userId: user.id } })) >= MAX_WORK_PHOTOS) {
    return { error: `You can show up to ${MAX_WORK_PHOTOS} work photos. Remove one first.` };
  }
  const image = await readUpload(formData, PHOTO_MAX_BYTES);
  if (!image.ok) return { error: image.error };
  const caption = String(formData.get("caption") ?? "").trim().slice(0, CAPTION_MAX);

  await db.workPhoto.create({ data: { userId: user.id, data: Buffer.from(image.bytes), type: image.type, caption } });
  refresh(user.id);
  return { ok: true };
}

export async function deleteWorkPhoto(photoId: string): Promise<PhotoResult> {
  const user = await requireActionUser();
  const { count } = await db.workPhoto.deleteMany({ where: { id: photoId, userId: user.id } });
  if (!count) return { error: "That photo is already gone." };
  refresh(user.id);
  return { ok: true };
}
