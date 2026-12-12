"use client";

import AnimatedContent from "./rb/AnimatedContent";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: number;
  scale?: number;
  stagger?: number;
  tilt?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  role?: string;
  "aria-label"?: string;
};

/** Scroll-triggered reveal powered by React Bits AnimatedContent (GSAP ScrollTrigger). */
export default function Reveal({ y = 60, blur = 8, scale = 0.96, delay = 0, children, ...rest }: Props) {
  return (
    <AnimatedContent
      distance={y}
      blur={blur}
      scale={scale}
      delay={delay}
      duration={0.9}
      ease="power3.out"
      threshold={0.12}
      {...rest}
    >
      {children}
    </AnimatedContent>
  );
}
