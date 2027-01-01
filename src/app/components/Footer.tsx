"use client";

import { useEffect, useRef, useState } from "react";
import { Github, Heart, Instagram, Linkedin, Mail } from "lucide-react";

const SOCIAL = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/bar-kaziro", icon: Linkedin },
  { label: "GitHub", href: "https://github.com/Phoenix-Dev1", icon: Github },
  { label: "Instagram", href: "https://www.instagram.com/barkaziro", icon: Instagram },
  { label: "Email", href: "mailto:barkaziro@gmail.com", icon: Mail },
];

const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";

/** Shuffles its letters when the mouse passes over, then settles again. */
const ScrambleText = ({ text }: { text: string }) => {
  const [shown, setShown] = useState(text);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const scramble = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(timer.current);
    let settled = 0;
    timer.current = setInterval(() => {
      settled += 1 / 3;
      if (settled >= text.length) {
        clearInterval(timer.current);
        setShown(text);
        return;
      }
      setShown(
        [...text]
          .map((char, i) =>
            i < settled || char === " " ? char : CHARS[Math.floor(Math.random() * CHARS.length)]
          )
          .join("")
      );
    }, 30);
  };

  return (
    <span onMouseEnter={scramble} className="cursor-default">
      {shown}
    </span>
  );
};

/** Lets small hearts fly when the mouse is on it. */
const HeartBurst = () => (
  <span className="group relative mx-1 inline-flex align-middle">
    <Heart className="h-4 w-4 fill-ember text-ember transition-transform group-hover:scale-125" />
    <span className="sr-only">love</span>
    {[-14, 0, 14].map((x, i) => (
      <Heart
        key={x}
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-0 hidden h-2.5 w-2.5 fill-ember text-ember group-hover:block"
        style={
          { "--x": `${x}px`, animation: `heart 1.4s ${i * 0.2}s ease-out infinite backwards` } as React.CSSProperties
        }
      />
    ))}
  </span>
);

const Footer = () => (
  <footer className="mx-auto mt-10 flex w-full max-w-[1480px] flex-col items-center justify-between gap-4 px-4 pb-24 pt-6 text-sm text-soft sm:flex-row sm:px-8 md:pb-8">
    <p>
      Made with <HeartBurst /> by <strong className="font-semibold text-ink">Bar Kaziro</strong>.{" "}
      <ScrambleText text="All rights reserved" />
    </p>
    <ul className="flex gap-1">
      {SOCIAL.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="icon-btn hover:text-ink">
            <Icon className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  </footer>
);

export default Footer;
