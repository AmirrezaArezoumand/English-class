const steps = [
  { title: "تعیین سطح", text: "یک متن کوتاه می‌نویسی و بعد مصاحبه‌ی زنده داری تا سطحت مشخص شود." },
  { title: "انتخاب دوره", text: "دوره یا کلاس زنده‌ی مناسب سطح و هدفت را انتخاب می‌کنی." },
  { title: "تمرین و کلاس", text: "درس ویدیویی می‌بینی، آزمون و تکلیف انجام می‌دهی و در کلاس حرف می‌زنی." },
  { title: "گواهی پایان دوره", text: "با کامل‌کردن دوره، گواهی قابل اعتبارسنجی می‌گیری." },
];
const numbers = ["۱", "۲", "۳", "۴"];

export function LearningPath() {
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
