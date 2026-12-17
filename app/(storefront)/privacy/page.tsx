import { redirect } from "next/navigation";

/** Old address. The policy itself is in `lib/policies.ts`. */
export default function PrivacyPage() {
  redirect("/policies/privacy");
}
