import { redirect } from "next/navigation";

/** Old address. The policy itself is in `lib/policies.ts`. */
export default function ShippingPage() {
  redirect("/policies/shipping-delivery");
}
