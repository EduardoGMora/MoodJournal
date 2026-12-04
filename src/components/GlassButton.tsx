import type { ButtonHTMLAttributes } from "react";
import { Glass, type GlassOptics } from "@samasante/liquid-glass";
import { cx } from "../lib/tw";

const DEFAULT_BUTTON_OPTICS: Partial<GlassOptics> = {
  frost: 10,
  saturate: 1.4,
  brightness: 0,
  specular: 0.7,
  bend: 0.18,
  depth: 0.3,
  curvature: 0.2,
};

/** Renders a native `<button>` inside a `@samasante/liquid-glass` `<Glass>` lens. */
export function GlassButton({
  className,
  glassClassName,
  optics,
  style,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  glassClassName?: string;
  optics?: Partial<GlassOptics>;
}) {
  return (
    <Glass
      className={cx(
        "transition-[transform,box-shadow,background,border-color] duration-[160ms] has-[:enabled:hover]:-translate-y-px has-[:disabled]:opacity-[0.58]",
        glassClassName,
      )}
      optics={optics ? { ...DEFAULT_BUTTON_OPTICS, ...optics } : DEFAULT_BUTTON_OPTICS}
      style={{ display: "inline-flex", ...style }}
    >
      <button
        type={type}
        className={cx(
          "inline-flex size-full cursor-pointer items-center justify-center rounded-[inherit] border-0 bg-transparent text-inherit disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    </Glass>
  );
}
