import { getSetting } from "@/features/content/store";

const numbers = ["۱", "۲", "۳", "۴"];

export async function LearningPath() {
  const steps = (await getSetting("home")).steps.filter((step) => step.title);
  if (steps.length === 0) return null;
  return (
    <section aria-labelledby="path" className="container-page mt-20">
      <h2 id="path" className="section-title">مسیر یادگیری تو</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="card relative p-5">
            <span aria-hidden className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-brand to-ink text-xl font-black text-gold ring-1 ring-gold/50">
              {numbers[index]}
            </span>
            <h3 className="mt-4 font-extrabold">{step.title}</h3>
            <p className="mt-2 text-sm leading-7 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
