import { Logo } from "@/components/logo";
import { PlainLink } from "@/components/ui/plain-link";
import { resolveStoreContact } from "@/lib/contact-defaults";
import { businessDays } from "@/lib/delivery-times";
import {
  getStoreContact,
  getWhatsappSupportUrl,
} from "@/lib/store-settings";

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
  { href: "/track", label: "Track order" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
];

const policyLinks: FooterItem[] = [
  { href: "/policies/shipping-delivery", label: "Shipping" },
  { href: "/policies/returns", label: "Returns & exchanges" },
  { href: "/cancellations", label: "Cancellations" },
  { href: "/policies/privacy", label: "Privacy" },
  { href: "/policies/terms", label: "Terms" },
  { href: "/policies", label: "All policies" },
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
  return (
    <PlainLink
      href={href}
      tone="onDark"
      size="md"
      {...(external ? { external: true as const } : {})}
    >
      {label}
    </PlainLink>
  );
}

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const [raw, whatsappUrl] = await Promise.all([
    getStoreContact(),
    getWhatsappSupportUrl(),
  ]);
  const store = resolveStoreContact(raw);

  const socials = [
    { label: "Instagram", href: store.instagramUrl },
    { label: "TikTok", href: store.tiktokUrl },
    { label: "Facebook", href: store.facebookUrl },
    { label: "X", href: store.twitterUrl },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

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
            {socials.length ? (
              <ul className="mt-4 flex flex-wrap gap-3">
                {socials.map((s) => (
                  <li key={s.label}>
                    <FooterLink href={s.href} label={s.label} external />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Shop">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-400">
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
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-400">
              Help
            </p>
            <ul className="mt-4 space-y-2.5">
              {helpLinks.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href} label={item.label} />
                </li>
              ))}
              {whatsappUrl ? (
                <li>
                  <FooterLink href={whatsappUrl} label="WhatsApp" external />
                </li>
              ) : null}
            </ul>
          </nav>

          <nav aria-label="Policies">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-400">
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
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-stone-400">
              Nigeria
            </p>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Nationwide delivery after payment confirms.
              {raw.deliveryTimes.map((time) => (
                <span key={time.label} className="block">
                  {time.label}: {businessDays(time)}
                </span>
              ))}
            </p>
            <PlainLink
              href="/shop"
              tone="inverse"
              size="md"
              className="mt-5 inline-block"
            >
              Start shopping
            </PlainLink>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-stone-800 pt-8 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Geezee Hairs. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {policyLinks.slice(0, 4).map((item) => (
              <li key={item.href}>
                <FooterLink href={item.href} label={item.label} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}