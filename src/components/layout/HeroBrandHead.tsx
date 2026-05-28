"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { HeroParallaxLayer, HeroParallaxSection } from "@/components/layout/HeroParallax";

const scriptLetterStyle = {
  fontFamily: "'ScriptThinPen', cursive",
  color: "#5C2D0E",
  fontSize: "clamp(200px, 25vw, 400px)",
  lineHeight: 0.85,
} as const;

const serifRestStyle = {
  fontFamily: "'Farabee', Georgia, serif",
  color: "#5C2D0E",
  fontWeight: 400,
  fontSize: "clamp(55px, 10vw, 150px)",
  paddingBottom: "0.05em",
} as const;

const taglineStyle = {
  fontFamily: "'ScriptThinPen', cursive",
  color: "#5C2D0E",
  fontSize: "clamp(15px, 2.5vw, 50px)",
  whiteSpace: "nowrap" as const,
};

type HeroBrandHeadProps = {
  scriptLetter: string;
  serifRest: string;
  titleClassName: string;
  serifStyle?: CSSProperties;
};

export function HeroBrandHead({ scriptLetter, serifRest, titleClassName, serifStyle }: HeroBrandHeadProps) {
  return (
    <HeroParallaxSection
      className="relative overflow-hidden -mt-[72px]"
      style={{ background: "#E9C892", minHeight: "clamp(800px, 80vh, 600px)" }}
    >
      <div
        className="absolute inset-0 z-[5] pointer-events-none select-none"
        style={{ paddingTop: "72px" }}
      >
        <HeroParallaxLayer
          className="absolute inset-0"
          mouseX={5}
          mouseY={4}
          scrollMulX={0.015}
          scrollMulY={0.06}
        >
          <div className={`absolute flex items-end leading-none ${titleClassName}`}>
            <span
              className="invisible shrink-0"
              style={scriptLetterStyle}
              aria-hidden
            >
              {scriptLetter}
            </span>
            <span style={{ ...serifRestStyle, ...serifStyle }}>{serifRest}</span>
          </div>
          <div className="absolute right-[25%] top-[45%] translate-y-[-50%]">
            <p style={taglineStyle}>искусство без границ</p>
          </div>
        </HeroParallaxLayer>
      </div>

      <HeroParallaxLayer
        className="absolute top-[300px] bottom-0 left-0 w-full pointer-events-none select-none inset-0 z-10"
        mouseX={8}
        mouseY={6}
        scrollMulX={0.02}
        scrollMulY={0.09}
      >
        <Image
          src="/фон.png"
          alt=""
          width={1920}
          height={720}
          className="w-full h-auto object-bottom"
          priority
        />
      </HeroParallaxLayer>

      <div
        className="absolute inset-0 pointer-events-none select-none z-20"
        style={{ paddingTop: "72px" }}
      >
        <HeroParallaxLayer
          className={`absolute flex items-end leading-none ${titleClassName}`}
          mouseX={10}
          mouseY={7}
          scrollMulX={0.025}
          scrollMulY={0.11}
        >
          <span style={scriptLetterStyle}>{scriptLetter}</span>
        </HeroParallaxLayer>
      </div>
    </HeroParallaxSection>
  );
}
