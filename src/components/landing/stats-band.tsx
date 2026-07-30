"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";
import { Clock, Layers, Sparkles, Users } from "lucide-react";

const STATS = [
  { icon: Users, value: 2847, suffix: "", label: "Triage sessions completed" },
  { icon: Clock, value: 108, suffix: "s", label: "Median time to a decision" },
  { icon: Layers, value: 4, suffix: "-tier", label: "Severity classification" },
  { icon: Sparkles, value: 96, suffix: "%", label: "Red flags caught by safety net" },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    const duration = 1300;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(to * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsBand() {
  return (
    <section className="relative border-y border-border/70 bg-secondary/40 py-12">
      <div className="container">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="flex items-start gap-3.5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <stat.icon className="size-[18px]" />
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  <Counter to={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-muted-foreground sm:text-xs">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-8 text-center text-[11px] text-muted-foreground">
          Figures shown are illustrative prototype data from the analytics dashboard.
        </p>
      </div>
    </section>
  );
}
