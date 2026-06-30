"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { ProofUploader } from "@/components/cert/proof-uploader";
import { submitCertification, type CertFormState } from "@/lib/cert-actions";

const INITIAL: CertFormState = {};

export function CertificationForm({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(submitCertification, INITIAL);

  if (state.message) {
    return <p className="text-sm text-primary">{state.message}</p>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <ProofUploader userId={userId} />
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "신청 중…" : "인증 신청"}
      </Button>
    </form>
  );
}
