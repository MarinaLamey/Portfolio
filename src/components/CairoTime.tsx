"use client";

import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" });

/** Local time for people writing from another time zone. Filled in by the browser, never by the server. */
export function CairoTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    const first = setTimeout(tick);
    const every = setInterval(tick, 10_000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, []);

  return time ? <>, {time} there now</> : null;
}
