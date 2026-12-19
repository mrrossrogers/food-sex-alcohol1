import { useEffect, useRef } from "react";
import "../styles/newsletter.css";

export default function Newsletter({ board = false, compact = false }: { board?: boolean; compact?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    const loader = document.createElement("script");
    loader.async = true;
    loader.src = "https://subscribe-forms.beehiiv.com/v3/loader.js";
    loader.dataset.beehiivForm = "c7f2ac13-a46c-4d20-9f15-e90882a6576f";
    loader.referrerPolicy = "no-referrer";
    const wrapper = container.parentElement!;
    const fit = () => {
      const ratio = Math.min(1, wrapper.clientWidth / container.offsetWidth);
      container.style.transform = "scale(" + ratio + ")";
      wrapper.style.height = Math.ceil(container.offsetHeight * ratio) + "px";
    };
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    window.addEventListener("resize", fit);
    observer.observe(container);
    container.append(loader);
    return () => {
      window.removeEventListener("resize", fit);
      observer.disconnect();
      cancelAnimationFrame(frame);
      container.replaceChildren();
    };
  }, []);

  return (
    <section
      className={board ? "dispatch board-dispatch" : "dispatch newsletter"}
      aria-labelledby="dispatch-title"
    >
      {!compact && <p className="eyebrow">The State of Humanity Report</p>}
      <h2 id="dispatch-title">Send me next week’s report</h2>
      <p>
        One excellent meal, one awkward question and the Department’s latest
        ruling. Delivered by email. Unsubscribe anytime.
      </p>
      <div className="dispatch-form">
        <div className="dispatch-host" ref={host} />
      </div>
      <a
        href="https://news.foodsexalcohol.com/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Subscribe on the newsletter site ↗
      </a>
    </section>
  );
}
