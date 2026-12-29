import { ArrowLeft, Check, MoveRight } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";
import { getSetting } from "@/features/content/store";
import styles from "./Home.module.css";

export async function LearningPath() {
  const { steps, cardTitle, benefits } = await getSetting("home");
  const path = steps.filter(({ title }) => title);
  return (
    <div className={styles.lower}>
      {path.length > 0 && (
        <section className={styles.path} aria-labelledby="path">
          <h2 className={styles.title} id="path">مسیر یادگیری شما</h2>
          <ol>
            {path.map(({ title, text }, index) => (
              <li key={index}>
                <details name="steps">
                  <summary>
                    <span className={styles.medal}>
                      <span className={styles.icon} aria-hidden style={{ "--tile": index } as React.CSSProperties} />
                    </span>
                    {title}
                  </summary>
                  <p>{text}</p>
                </details>
                {index < path.length - 1 && <span className={styles.trail}><MoveRight aria-hidden /></span>}
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className={styles.why} aria-labelledby="why">
        <h2 id="why">
          {cardTitle === `چرا ${site.name}؟`
            ? <>چرا <bdi dir="ltr">English<span>Pro</span></bdi> ؟</>
            : cardTitle}
        </h2>
        <ul>
          {benefits.filter(Boolean).map((text, i) => <li key={i}><Check strokeWidth={5} aria-hidden />{text}</li>)}
        </ul>
        <Link className={styles.cta} href="/about">بیشتر بدانید <ArrowLeft aria-hidden strokeWidth={3} /></Link>
      </section>
    </div>
  );
}
