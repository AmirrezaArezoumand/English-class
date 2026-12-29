"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PALETTE_COOKIE, type PaletteId, palettes } from "@/config/palettes";

export function PalettePicker({ current }: { current: PaletteId }) {
  const router = useRouter();
  const [selected, setSelected] = useState(current);

  function choose(id: PaletteId) {
    setSelected(id);
    // Colours change at once; the refresh then swaps in the artwork for this theme.
    document.documentElement.dataset.palette = id;
    document.cookie = `${PALETTE_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div role="group" aria-label="تم رنگی" className="grid grid-cols-2 gap-2">
      {palettes.map(({ id, label, swatch }) => (
        <button key={id} type="button" onClick={() => choose(id)} aria-pressed={id === selected} className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl border border-line px-2 py-2 text-xs aria-pressed:border-2 aria-pressed:border-accent aria-pressed:font-bold">
          <span aria-hidden className="flex gap-1">
            {swatch.map((color) => (
              <span key={color} className="size-5 rounded-full border border-white/40" style={{ background: color }} />
            ))}
          </span>
          <span className="flex items-center gap-1 whitespace-nowrap">
            {id === selected && <Check aria-hidden className="size-3.5" />}
            {label}
          </span>
        </button>
      ))}
    </div>
  );
}
