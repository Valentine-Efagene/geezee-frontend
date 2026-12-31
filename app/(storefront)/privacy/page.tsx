import { redirect } from "next/navigation";

/** Old address. The owner edits the policy itself under Shop content. */
export default function PrivacyPage() {
  redirect("/policies/privacy");
}
