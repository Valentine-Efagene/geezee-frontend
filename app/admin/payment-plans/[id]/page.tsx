"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PaymentPlanForm } from "@/components/admin/payment-plan-form";
import { AdminSettingsFormSkeleton } from "@/components/ui/skeleton-layouts";
import { fetchPaymentPlan } from "@/lib/admin-payment-plans";
import type { PaymentPlan } from "@/lib/payment-plans";

export default function EditPaymentPlanPage() {
  const { id } = useParams<{ id: string }>();
  const [plan, setPlan] = useState<PaymentPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentPlan(id)
      .then(setPlan)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Could not load this plan"),
      );
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );
  }
  return plan ? <PaymentPlanForm plan={plan} /> : <AdminSettingsFormSkeleton />;
}
