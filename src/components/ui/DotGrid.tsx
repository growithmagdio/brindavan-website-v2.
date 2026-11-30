interface DotGridProps {
  opacity?: number;
  color?: string;
  size?: number;
}

/**
 * The premium (Apple-style) design system is deliberately flat: no decorative
 * textures behind content. The component is kept so existing imports keep
 * working, but it now renders nothing.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function DotGrid(_props: DotGridProps) {
  return null;
}
