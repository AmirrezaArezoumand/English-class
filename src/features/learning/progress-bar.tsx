import { toPersianNumber } from "@/lib/format";

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="space-y-1">
      <p className="flex justify-between text-sm font-bold"><span>{label}</span><span>{toPersianNumber(value)}٪</span></p>
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-bg">
        <div className="h-full rounded-full bg-gold" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
