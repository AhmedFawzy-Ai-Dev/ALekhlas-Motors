import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

type Variant =
  | "primary"
  | "accent"
  | "secondary"
  | "outline"
  | "outline-dark"
  | "success"
  | "ghost";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-gutter-sm font-label rounded transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-secondary focus-visible:outline-accent",
  accent: "bg-accent text-on-accent hover:bg-ice-blue focus-visible:outline-pure-white",
  secondary:
    "bg-dark-surface-container text-on-dark-surface border border-brand-blue hover:border-accent focus-visible:outline-accent",
  outline:
    "bg-surface border border-outline-variant text-on-surface hover:border-primary focus-visible:outline-accent",
  "outline-dark":
    "bg-dark-surface-container text-on-dark-surface border border-brand-blue hover:border-accent",
  success: "bg-success text-on-success hover:brightness-110 focus-visible:outline-accent",
  ghost: "text-primary hover:text-secondary",
};

const sizes: Record<Size, string> = {
  sm: "text-label-md px-3 py-1.5",
  md: "text-label-md px-4 py-2.5",
  lg: "text-label-lg px-6 py-3.5",
  icon: "w-9 h-9 rounded-full p-0",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: ReactNode;
  iconLeft?: IconName;
  iconRight?: IconName;
  /** animate the right icon on hover (translateX) */
  animateRight?: boolean;
}

type ButtonProps = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined;
  };
type LinkProps = CommonProps & {
  href: string;
  "aria-label"?: string;
  target?: string;
  rel?: string;
};

export function Button(props: ButtonProps | LinkProps) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
    iconLeft,
    iconRight,
    animateRight,
  } = props;

  const content = (
    <>
      {iconLeft && <Icon name={iconLeft} className="w-[1.1em] h-[1.1em]" />}
      {children}
      {iconRight && (
        <Icon
          name={iconRight}
          className={cn(
            "w-[1.1em] h-[1.1em]",
            animateRight && "transition-transform duration-state-change group-hover:translate-x-1",
          )}
        />
      )}
    </>
  );

  const classes = cn(base, variants[variant], sizes[size], animateRight && "group", className);

  if ("href" in props && props.href !== undefined) {
    return (
      <Link
        href={props.href}
        target={props.target}
        rel={props.rel}
        aria-label={props["aria-label"]}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    className: _c,
    children: _ch,
    iconLeft: _il,
    iconRight: _ir,
    animateRight: _ar,
    href: _h,
    type = "button",
    ...native
  } = props as ButtonProps;

  return (
    <button type={type} className={classes} {...native}>
      {content}
    </button>
  );
}
