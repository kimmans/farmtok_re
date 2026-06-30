import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Props {
  basePath: string;
  defaultValue?: string;
  placeholder?: string;
  /** 검색 시 함께 유지할 파라미터 (category, sort 등) */
  hidden?: Record<string, string | undefined>;
}

/** GET 폼 기반 검색 (JS 없이도 동작) */
export function SearchBar({ basePath, defaultValue, placeholder = "검색", hidden = {} }: Props) {
  return (
    <form action={basePath} className="relative">
      {Object.entries(hidden).map(([k, v]) =>
        v ? <input key={k} type="hidden" name={k} value={v} /> : null,
      )}
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input name="q" defaultValue={defaultValue} placeholder={placeholder} className="pl-9" />
    </form>
  );
}
