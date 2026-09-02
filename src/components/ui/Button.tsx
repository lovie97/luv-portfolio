"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

type Variant = "primary" | "hue" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Replaces the label while `success` is true (e.g. "Copied"). */
  success?: boolean;
  successLabel?: React.ReactNode;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

type ButtonAsButton = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & { href?: undefined };
type ButtonAsLink = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    href: string;
    /** Force a plain anchor (for standalone apps or external URLs). */
    plain?: boolean;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClass: Record<Variant, string> = {
  primary: "btn-primary",
  hue: "btn-hue",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
};
const sizeClass: Record<Size, string> = { sm: "btn-sm", md: "", lg: "btn-lg" };

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const { variant = "primary", size = "md", loading, success, successLabel, icon, iconRight, className, children, ...rest } = props;
  const classes = cn("btn", variantClass[variant], sizeClass[size], className);

  const content = (
    <>
      {loading ? <Spinner /> : success ? null : icon}
      <span className={cn(loading && "opacity-80")}>{success ? successLabel ?? children : children}</span>
      {!loading && !success ? iconRight : null}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, plain, ...anchor } = rest as ButtonAsLink;
    const isExternal = /^https?:\/\//.test(href);
    if (plain || isExternal) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          className={classes}
          {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...anchor}
        >
          {content}
        </a>
      );
    }
    return (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} {...anchor}>
        {content}
      </Link>
    );
  }

  const { type = "button", disabled, ...button } = rest as ButtonAsButton;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...button}
    >
      {content}
    </button>
  );
});
