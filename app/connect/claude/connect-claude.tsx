"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AuthScaffold } from "@/components/auth/auth-scaffold";
import { Button } from "@/components/ui/button";
import { PlainLink } from "@/components/ui/plain-link";
import { AuthFormSkeleton } from "@/components/ui/skeleton-layouts";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { answerClaudeRequest, fetchClaudeRequest } from "@/lib/admin-claude";
import { ApiHttpError } from "@/lib/api";

type Asking = { clientName: string; shareContacts: boolean };

const problemOf = (error: unknown) =>
  error instanceof ApiHttpError && error.status === 404
    ? "This request has expired. Connect again from Claude."
    : "Something went wrong. Connect again from Claude.";

/** Where the owner says yes or no to Claude reading the shop. */
export function ConnectClaude() {
  const { authReady, session } = useAuth();
  const router = useRouter();
  const id = useSearchParams().get("request") ?? "";
  const [asking, setAsking] = useState<Asking | null>(null);
  const [problem, setProblem] = useState(id ? "" : "Start from Claude to connect it.");
  const [answering, setAnswering] = useState<"yes" | "no" | null>(null);
  const signedIn = Boolean(session);
  const isOwner = session?.role === "admin";

  useEffect(() => {
    if (!authReady || !id) return;
    if (!signedIn) {
      router.replace(
        `/login?from=${encodeURIComponent(`/connect/claude?request=${encodeURIComponent(id)}`)}`,
      );
      return;
    }
    if (!isOwner) return;
    let stale = false;
    fetchClaudeRequest(id)
      .then((loaded) => {
        if (!stale) setAsking(loaded);
      })
      .catch((error) => {
        if (!stale) setProblem(problemOf(error));
      });
    return () => {
      stale = true;
    };
  }, [authReady, signedIn, isOwner, id, router]);

  async function answer(approve: boolean) {
    setAnswering(approve ? "yes" : "no");
    try {
      const { redirectUrl } = await answerClaudeRequest(id, approve);
      window.location.assign(redirectUrl);
    } catch (error) {
      setProblem(problemOf(error));
      setAnswering(null);
    }
  }

  const refused =
    problem || (authReady && signedIn && !isOwner ? "Only the shop owner can connect Claude." : "");
  if (refused) {
    return (
      <AuthScaffold kicker="Geezee" title="Connect Claude">
        <p role="alert" className="text-sm text-stone-700">
          {refused}
        </p>
        <PlainLink href={isOwner ? "/admin/claude" : "/"} tone="emphasis" className="mt-6">
          {isOwner ? "Claude settings" : "Go to the shop"}
        </PlainLink>
      </AuthScaffold>
    );
  }
  if (!asking) return <AuthFormSkeleton label="Loading the request" />;

  return (
    <AuthScaffold
      kicker="Geezee"
      title={`Connect ${asking.clientName}?`}
      subtitle="Only say yes if you just started this yourself."
    >
      <ul className="list-disc space-y-2 pl-5 text-sm text-stone-700">
        <li>It can read orders, money, stock, customers and settings.</li>
        <li>It cannot change anything.</li>
        <li>
          {asking.shareContacts
            ? "It sees customers' emails, phone numbers and addresses."
            : "It sees customers' names, but not how to contact them."}
        </li>
        <li>It ends after 30 days, or when you disconnect it.</li>
      </ul>
      <div className="mt-8 flex flex-col gap-2">
        <Button fullWidth disabled={Boolean(answering)} onClick={() => void answer(true)}>
          <SpinnerButtonContent pending={answering === "yes"} label="Connect">
            Connect
          </SpinnerButtonContent>
        </Button>
        <Button
          variant="secondary"
          fullWidth
          disabled={Boolean(answering)}
          onClick={() => void answer(false)}
        >
          <SpinnerButtonContent pending={answering === "no"} label="Don't connect">
            Don&apos;t connect
          </SpinnerButtonContent>
        </Button>
      </div>
    </AuthScaffold>
  );
}
