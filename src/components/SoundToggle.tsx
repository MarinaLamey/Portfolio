"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Cosmos } from "@/space/sound";
import styles from "./Header.module.css";

const KEY = "cosmos-sound";
type State = "waiting" | "playing" | "muted";

/**
 * The sound of the universe, and the button that silences it.
 * Browsers only allow sound after a tap, click or key press, so it starts at the
 * first one of those (or on a scroll, once the page has had one). The choice to
 * mute is remembered.
 */
export function SoundToggle() {
  const [state, setState] = useState<State>("waiting");
  const [asked, setAsked] = useState(false);
  const live = useRef<{ ctx: AudioContext; cosmos: Cosmos } | null>(null);
  const starting = useRef(false);
  const muted = useRef(false);

  const depth = () => Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));

  const start = useCallback(async () => {
    if (muted.current || starting.current) return;
    if (live.current) {
      await live.current.ctx.resume().catch(() => {});
      live.current.cosmos.setOn(true);
      setState("playing");
      return;
    }
    starting.current = true;
    try {
      const ctx = new AudioContext({ latencyHint: "playback" });
      await ctx.resume().catch(() => {});
      if (ctx.state !== "running") {
        void ctx.close();
        return;
      }
      const { createCosmos } = await import("@/space/sound");
      const cosmos = createCosmos(ctx);
      cosmos.setDepth(depth());
      cosmos.setOn(!muted.current);
      live.current = { ctx, cosmos };
      setState(muted.current ? "muted" : "playing");
    } catch {
      // No sound on this device: the page works the same without it.
    } finally {
      starting.current = false;
    }
  }, []);

  useEffect(() => {
    muted.current = localStorage.getItem(KEY) === "off";
    if (muted.current) setState("muted");

    let lastY = scrollY;
    let lastT = performance.now();
    let speed = 0;

    const onScroll = () => {
      const t = performance.now();
      const dt = Math.max(16, t - lastT) / 1000;
      speed = Math.max(speed, Math.abs(scrollY - lastY) / innerHeight / dt);
      lastY = scrollY;
      lastT = t;
      const s = live.current;
      if (s) s.cosmos.setDepth(depth());
      else if (!muted.current) {
        // Scrolling alone does not unlock sound until the page has been tapped or clicked once
        if (navigator.userActivation?.hasBeenActive) void start();
        else setAsked(true);
      }
    };
    const onGesture = () => {
      if (!live.current && !muted.current) void start();
    };
    const onVisible = () => {
      const s = live.current;
      if (!s) return;
      if (document.hidden) void s.ctx.suspend();
      else if (!muted.current) void s.ctx.resume();
    };
    // Speed fades when scrolling stops; stars twinkle now and then
    const pulse = setInterval(() => {
      const s = live.current;
      speed *= 0.6;
      if (s && !muted.current && !document.hidden) {
        s.cosmos.setSpeed(speed);
        s.cosmos.tick();
      }
    }, 120);

    addEventListener("scroll", onScroll, { passive: true });
    for (const e of ["pointerdown", "keydown", "touchend"]) addEventListener(e, onGesture, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(pulse);
      removeEventListener("scroll", onScroll);
      for (const e of ["pointerdown", "keydown", "touchend"]) removeEventListener(e, onGesture);
      document.removeEventListener("visibilitychange", onVisible);
      void live.current?.ctx.close();
      live.current = null;
    };
  }, [start]);

  const toggle = () => {
    const s = live.current;
    if (state === "muted") {
      muted.current = false;
      localStorage.setItem(KEY, "on");
      void start();
      return;
    }
    muted.current = true;
    localStorage.setItem(KEY, "off");
    setState("muted");
    if (s) {
      s.cosmos.setOn(false);
      setTimeout(() => {
        if (muted.current) void s.ctx.suspend();
      }, 900);
    }
  };

  const on = state !== "muted";
  return (
    <button
      type="button"
      className={styles.sound}
      onClick={toggle}
      aria-pressed={on}
      data-state={state}
      data-asked={asked && state === "waiting" ? "" : undefined}
      title={on ? "Turn the sound of space off" : "Turn the sound of space on"}
    >
      <span className={styles.bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={styles.soundLabel}>Sound</span>
    </button>
  );
}
