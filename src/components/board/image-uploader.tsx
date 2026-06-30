"use client";

import * as React from "react";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image";

const BUCKET = "post-images";
const MAX_IMAGES = 8;

interface UploadedImage {
  url: string;
  path: string;
}

/** 글 작성/수정 시 이미지 첨부 (압축 → Storage 업로드) */
export function ImageUploader({
  userId,
  initial = [],
}: {
  userId: string;
  initial?: string[];
}) {
  const [images, setImages] = React.useState<UploadedImage[]>(
    initial.map((url) => ({ url, path: pathFromUrl(url) })),
  );
  const [uploading, setUploading] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // 같은 파일 재선택 허용
    if (files.length === 0) return;

    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      setError(`이미지는 최대 ${MAX_IMAGES}장까지 첨부할 수 있습니다.`);
      return;
    }
    setError(null);
    const targets = files.slice(0, room);
    const supabase = createClient();
    setUploading((n) => n + targets.length);

    for (const file of targets) {
      try {
        const blob = await compressImage(file);
        const path = `${userId}/${crypto.randomUUID()}.webp`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { contentType: "image/webp", upsert: false });
        if (upErr) throw upErr;
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        setImages((prev) => [...prev, { url: data.publicUrl, path }]);
      } catch {
        setError("일부 이미지를 업로드하지 못했습니다.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function remove(img: UploadedImage) {
    setImages((prev) => prev.filter((i) => i.url !== img.url));
    try {
      if (img.path) await createClient().storage.from(BUCKET).remove([img.path]);
    } catch {
      /* 스토리지 정리 실패는 무시 (DB엔 이미 미반영) */
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">사진 (선택, 최대 {MAX_IMAGES}장)</span>

      {/* 폼 제출용 hidden inputs */}
      {images.map((img) => (
        <input key={img.url} type="hidden" name="images" value={img.url} />
      ))}

      <div className="flex flex-wrap gap-2">
        {images.map((img) => (
          <div key={img.url} className="relative size-20 overflow-hidden rounded-lg border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="첨부 이미지" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => remove(img)}
              aria-label="이미지 제거"
              className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex size-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {uploading > 0 ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {uploading > 0 ? "업로드중" : "사진 추가"}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={onSelect}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

/** 공개 URL에서 버킷 내 경로 추출 (.../post-images/<path>) */
function pathFromUrl(url: string): string {
  const marker = `/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? "" : url.slice(i + marker.length);
}
