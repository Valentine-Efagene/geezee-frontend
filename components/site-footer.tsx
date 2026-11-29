import Link from "next/link";
import { Logo } from "@/components/logo";
import { whatsappSupportUrl } from "@/lib/contact";

const shopLinks = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?collection=classic", label: "Classic" },
  { href: "/shop?collection=elite", label: "Elite" },
  { href: "/shop?sort=newest", label: "New this season" },
] as const;

type FooterItem = { href: string; label: string; external?: boolean };

const helpLinks: FooterItem[] = [
  { href: "/login", label: "Sign in" },
  { href: "/dashboard", label: "Your orders" },
  { href: "/policies", label: "All policies" },
  { href: whatsappSupportUrl, label: "Questions on WhatsApp", external: true },
];

const policyLinks: FooterItem[] = [
  { href: "/policies/shipping-delivery", label: "Shipping & delivery" },
  { href: "/policies/returns", label: "Returns & refunds" },
  { href: "/policies/privacy", label: "Privacy" },
  { href: "/policies/terms", label: "Terms" },
];

function FooterLink({
  href,
  label,
  external,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  const className =
    "text-sm text-stone-400 transition-colors hover:text-white";
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-800 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo
              href="/"
              height={34}
              className="h-[34px] w-auto brightness-0 invert"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-400">
              Premium wigs and lace units from Nigeria.
            </p>
          </div>

          <nav aria-label="Shop">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5">
              {shopLinks.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href} label={item.label} />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
              Help
            </p>
            <ul className="mt-4 space-y-2.5">
              {helpLinks.map((item) => (
                <li key={item.href}>
                  <FooterLink
                    href={item.href}
                    label={item.label}
                    external={item.external}
                  />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Policies">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
              Policies
            </p>
            <ul className="mt-4 space-y-2.5">
              {policyLinks.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href} label={item.label} />
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
              Nigeria
            </p>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Nationwide delivery. Lagos 2–3 business days; other states 3–7
              after payment confirms.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block text-sm font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
            >
              Start shopping
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-stone-800 pt-8 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Geezee Hairs. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {policyLinks.map((item) => (
              <li key={item.href}>
                <FooterLink href={item.href} label={item.label} />
              </li>
            ))}
          </ul>
          <p className="text-stone-600">Pay in ₦</p>
        </div>
      </div>
    </footer>
  );
}