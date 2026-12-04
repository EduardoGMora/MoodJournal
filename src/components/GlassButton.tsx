import type { ButtonHTMLAttributes } from "react";
import { cx } from "../lib/tw";

/** Renders a frosted-glass native `<button>` styled with CSS backdrop blur. */
export function GlassButton({
  className,
  glassClassName,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  glassClassName?: string;
}) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex cursor-pointer items-center justify-center backdrop-blur-md transition-[transform,box-shadow,background,border-color] duration-[160ms] enabled:hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-[0.58]",
        glassClassName,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
