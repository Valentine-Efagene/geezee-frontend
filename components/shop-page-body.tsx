import { cn } from "@/lib/cn";
import { resolveStoreContact } from "@/lib/contact-defaults";
import { businessDays } from "@/lib/delivery-times";
import { plainLinkClassName } from "@/lib/plain-link";
import { fillPage, type ShopPage } from "@/lib/shop-pages";
import { getStoreContact } from "@/lib/store-settings";

/** The owner's words, with live details filled in. */
export async function ShopPageBody({
  page,
  className,
}: {
  page: ShopPage | null;
  className?: string;
}) {
  if (!page) {
    return (
      <p className={cn("text-sm text-stone-600", className)}>
        We can&apos;t show this page right now. Please try again in a few minutes.
      </p>
    );
  }
  const store = await getStoreContact();
  const { deliveryTimes, returnRules } = store;
  const { whatsappUrl, contactEmail } = resolveStoreContact(store);
  const html = fillPage(page.body, {
    deliveryTimes: deliveryTimes.length
      ? deliveryTimes.map((t) => `${t.label}: about ${businessDays(t)}`)
      : ["The time for your state is shown at checkout"],
    returnExclusions: returnRules.exclusions,
    restockingPercent: returnRules.restockingPercent,
    whatsappUrl,
    contactEmail,
  }).replaceAll("<a ", `<a class="${plainLinkClassName({ tone: "default" })}" `);
  return (
    <div
      className={cn(
        "text-sm leading-relaxed text-stone-700 [&_h3]:mt-4 [&_h3]:font-medium [&_h3]:text-stone-900 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&>:first-child]:mt-0",
        className,
      )}
      // The API keeps only simple formatting: see RichText there.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
