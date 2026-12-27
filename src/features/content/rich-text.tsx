import { parseText } from "./text";

export function RichText({ source }: { source: string }) {
  return (
    <div className="space-y-4 leading-9">
      {parseText(source).map((block, i) =>
        block.type === "heading" ? (
          <h2 key={i} className="pt-3 text-xl font-extrabold" dir="auto">{block.text}</h2>
        ) : block.type === "list" ? (
          <ul key={i} className="list-disc space-y-1 ps-6">
            {block.items.map((item, j) => <li key={j} dir="auto">{item}</li>)}
          </ul>
        ) : (
          <p key={i} className="whitespace-pre-line" dir="auto">{block.text}</p>
        ),
      )}
    </div>
  );
}
