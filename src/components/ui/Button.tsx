import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-primary-container text-on-primary-container",
  secondary: "border border-outline-variant bg-card text-on-surface",
  danger: "bg-error text-on-error",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

/** Pill button. It is at least 44px high, so that it is easy to tap. */
export function Button({ variant = "primary", className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-label-lg transition-opacity duration-120 active:opacity-80 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
