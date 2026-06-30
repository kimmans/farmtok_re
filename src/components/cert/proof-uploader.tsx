"use client";

import * as React from "react";
import { FilePlus, FileText, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image";

const BUCKET = "certifications";
const MAX = 5;

interface Proof {
  path: string;
  name: string;
  kind: "image" | "pdf";
  preview?: string;
}

/** 청년농 인증 증빙 업로더 (비공개 버킷, 경로 저장) */
export function ProofUploader({ userId }: { userId: string }) {
  const [items, setItems] = React.useState<Proof[]>([]);
  const [uploading, setUploading] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    const room = MAX - items.length;
    if (room <= 0) {
      setError(`증빙은 최대 ${MAX}개까지 첨부할 수 있습니다.`);
      return;
    }
    setError(null);
    const targets = files.slice(0, room);
    const supabase = createClient();
    setUploading((n) => n + targets.length);

    for (const file of targets) {
      try {
        const isPdf = file.type === "application/pdf";
        const blob = isPdf ? file : await compressImage(file, { maxDim: 1600, quality: 0.85 });
        const ext = isPdf ? "pdf" : "webp";
        const contentType = isPdf ? "application/pdf" : "image/webp";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { contentType, upsert: false });
        if (upErr) throw upErr;
        setItems((prev) => [
          ...prev,
          {
            path,
            name: file.name,
            kind: isPdf ? "pdf" : "image",
            preview: isPdf ? undefined : URL.createObjectURL(file),
          },
        ]);
      } catch {
        setError("일부 파일을 업로드하지 못했습니다.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function remove(p: Proof) {
    setItems((prev) => prev.filter((i) => i.path !== p.path));
    try {
      await createClient().storage.from(BUCKET).remove([p.path]);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((p) => (
        <input key={p.path} type="hidden" name="proofs" value={p.path} />
      ))}

      <div className="flex flex-wrap gap-2">
        {items.map((p) => (
          <div key={p.path} className="relative size-24 overflow-hidden rounded-lg border border-border">
            {p.kind === "image" && p.preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.preview} alt={p.name} className="size-full object-cover" />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1 bg-muted p-1 text-center">
                <FileText className="size-6 text-muted-foreground" />
                <span className="line-clamp-2 text-[10px] text-muted-foreground">{p.name}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => remove(p)}
              aria-label="삭제"
              className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}

        {items.length < MAX && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {uploading > 0 ? <Loader2 className="size-5 animate-spin" /> : <FilePlus className="size-5" />}
            {uploading > 0 ? "업로드중" : "서류 첨부"}
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*,application/pdf" multiple hidden onChange={onSelect} />
      <p className="text-xs text-muted-foreground">선정 증빙(선정 통지서 등) 이미지 또는 PDF. 최대 {MAX}개.</p>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
