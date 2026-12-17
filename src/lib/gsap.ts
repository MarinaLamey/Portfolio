"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Register once. useGSAP scopes selectors to a ref and reverts every tween,
// ScrollTrigger and SplitText it created when the component unmounts.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

gsap.defaults({ ease: "power3.out", duration: 0.8 });

/** Strong ease-out, matching --ease-out in globals.css. */
export const EASE_OUT = "expo.out";
/** Ease-in-out for things moving on screen. */
export const EASE_IN_OUT = "power3.inOut";

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_REDUCED = "(prefers-reduced-motion: reduce)";
/** Pointer effects (magnetic buttons, card parallax) only make sense with a mouse. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
