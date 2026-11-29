import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import {
  plainLinkClassName,
  type PlainLinkSize,
  type PlainLinkTone,
} from "@/lib/plain-link";

type SharedProps = {
  tone?: PlainLinkTone;
  size?: PlainLinkSize;
  className?: string;
  children: ReactNode;
};

type PlainLinkAsLink = SharedProps &
  Omit<ComponentProps<typeof Link>, "className"> & {
    external?: false;
  };

type PlainLinkAsAnchor = SharedProps &
  Omit<ComponentProps<"a">, "className"> & {
    external: true;
    href: string;
  };

export type PlainLinkProps = PlainLinkAsLink | PlainLinkAsAnchor;

export function PlainLink({
  tone,
  size,
  className,
  children,
  ...props
}: PlainLinkProps) {
  const merged = plainLinkClassName({ tone, size, className });

  if ("external" in props && props.external) {
    const { external: _e, href, target, rel, ...anchor } = props;
    return (
      <a
        href={href}
        className={merged}
        target={target ?? "_blank"}
        rel={rel ?? "noopener noreferrer"}
        {...anchor}
      >
        {children}
      </a>
    );
  }

  const { href, ...linkProps } = props as PlainLinkAsLink;
  return (
    <Link href={href} className={merged} {...linkProps}>
      {children}
    </Link>
  );
}