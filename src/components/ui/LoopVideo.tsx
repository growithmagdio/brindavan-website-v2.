"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface LoopVideoProps {
  /** Path without extension; expects `${src}.mp4` and `${src}.webm`. */
  src: string;
  poster: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Muted, looping background film (Higgsfield-rendered). Plays only while on
 * screen; reduced-motion visitors get the still poster instead.
 */
export function LoopVideo({ src, poster, className, style }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reducedMotion) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { rootMargin: "200px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reducedMotion]);

  if (reducedMotion) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={poster} alt="" aria-hidden className={className} style={{ objectFit: "cover", ...style }} />;
  }

  return (
    <video
      ref={ref}
      aria-hidden
      className={className}
      style={{ objectFit: "cover", ...style }}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
    >
      <source src={`${src}.webm`} type="video/webm" />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
