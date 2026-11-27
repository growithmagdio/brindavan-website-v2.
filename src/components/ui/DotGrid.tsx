interface DotGridProps {
  opacity?: number;
  color?: string;
  size?: number;
}

export function DotGrid({ opacity = 0.6, color = "#C8C8C8", size = 28 }: DotGridProps) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
        backgroundImage: `radial-gradient(circle, ${color} 1.2px, transparent 1.2px)`,
        backgroundSize: `${size}px ${size}px`,
        opacity,
      }}
    />
  );
}
