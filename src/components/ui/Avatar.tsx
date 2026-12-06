import type { HTMLAttributes } from "react";

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const letters =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : name.slice(0, 2);
  return letters.toUpperCase();
}

type AvatarProps = HTMLAttributes<HTMLSpanElement> & {
  name: string;
};

/** Initials in a circle. Colors come from `className`; `children` overlay it (e.g. a status dot). */
export function Avatar({ name, className = "", children, ...props }: AvatarProps) {
  return (
    <span
      className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${className}`}
      {...props}
    >
      {initials(name)}
      {children}
    </span>
  );
}
