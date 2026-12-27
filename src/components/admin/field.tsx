type Props = { name: string; label: string; value?: string; max: number; rows?: number; required?: boolean; ltr?: boolean };

export function Field({ name, label, value = "", max, rows, required, ltr }: Props) {
  const shared = { name, maxLength: max, required, defaultValue: value, dir: ltr ? "ltr" : "auto" };
  return (
    <label className="label">
      {label}
      {rows ? <textarea {...shared} rows={rows} className="field py-3" /> : <input {...shared} className="field" />}
    </label>
  );
}

export function StatusField({ value = "DRAFT" }: { value?: string }) {
  return (
    <label className="label">
      وضعیت
      <select name="status" defaultValue={value} className="field">
        <option value="DRAFT">پیش‌نویس</option>
        <option value="PUBLISHED">منتشرشده</option>
        <option value="ARCHIVED">بایگانی</option>
      </select>
    </label>
  );
}
