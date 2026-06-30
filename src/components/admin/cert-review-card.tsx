"use client";

import * as React from "react";
import { MapPin, Check, X, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { reviewCertification } from "@/lib/cert-actions";
import { formatRelativeTime } from "@/lib/utils";

export interface ReviewProof {
  url: string;
  isPdf: boolean;
}

export function CertReviewCard({
  id,
  nickname,
  region,
  createdAt,
  proofs,
}: {
  id: string;
  nickname: string;
  region: string | null;
  createdAt: string;
  proofs: ReviewProof[];
}) {
  const [rejecting, setRejecting] = React.useState(false);

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {nickname.charAt(0)}
        </span>
        <div>
          <p className="font-semibold">{nickname}</p>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            {region && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3" />
                {region}
              </span>
            )}
            <span>· {formatRelativeTime(createdAt)} 신청</span>
          </p>
        </div>
      </div>

      {/* 증빙 */}
      <div className="flex flex-wrap gap-2">
        {proofs.map((p, i) =>
          p.isPdf ? (
            <a
              key={i}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-border text-xs text-muted-foreground hover:border-primary/50"
            >
              <FileText className="size-6" />
              PDF 열기
            </a>
          ) : (
            <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" className="size-24 overflow-hidden rounded-lg border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`증빙 ${i + 1}`} className="size-full object-cover" />
            </a>
          ),
        )}
      </div>

      {/* 액션 */}
      {rejecting ? (
        <form action={reviewCertification} className="flex flex-col gap-2">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="approve" value="false" />
          <input
            name="note"
            placeholder="반려 사유 (신청자에게 표시됩니다)"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          />
          <div className="flex gap-2">
            <Button type="submit" variant="destructive" size="sm">
              반려 확정
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setRejecting(false)}>
              취소
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex gap-2">
          <form action={reviewCertification}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="approve" value="true" />
            <Button type="submit" size="sm">
              <Check />
              승인
            </Button>
          </form>
          <Button type="button" variant="outline" size="sm" onClick={() => setRejecting(true)}>
            <X />
            반려
          </Button>
        </div>
      )}
    </Card>
  );
}
