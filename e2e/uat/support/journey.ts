import { writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { test, type BrowserContext, type Page } from "@playwright/test";
import { watchContext } from "./coverage";
import { prepareContext, resetShop, urls } from "./world";

/** Who acts. "Setup" steps prepare data and may use the API; everyone else only uses what is on screen. */
export type Actor = "Shopper" | "Owner" | "Rider" | "Setup";
export type JourneyWorld = { page: Page; context: BrowserContext; newVisitor: () => Promise<Page> };
export type JourneyStep = { actor: Actor; title: string; run: (world: JourneyWorld) => Promise<void> };
type Outcome = { ok: boolean; millis: number; error?: string };

/**
 * One journey per folder. Steps share a browser and run in order. A failed step does not stop the later ones, so
 * one run shows everything that is wrong. `report.md` in the same folder is rewritten every time.
 */
export function uatJourney(meta: { folder: string; title: string; purpose: string }, steps: JourneyStep[]) {
  test(meta.title, async ({ browser }, testInfo) => {
    const outcomes: Outcome[] = [];
    const contexts: BrowserContext[] = [];
    const watched: { finish: () => Promise<void> }[] = [];
    const newContext = async () => {
      const context = await browser.newContext({ ...testInfo.project.use, baseURL: urls.web });
      await prepareContext(context);
      watched.push(watchContext(context));
      contexts.push(context);
      return context;
    };
    const started = Date.now();
    try {
      await resetShop();
      const context = await newContext();
      const page = await context.newPage();
      const world: JourneyWorld = { page, context, newVisitor: async () => (await newContext()).newPage() };
      for (const [i, step] of steps.entries()) {
        const from = Date.now();
        try {
          await test.step(`${i + 1}. ${step.actor}: ${step.title}`, () => step.run(world));
          outcomes.push({ ok: true, millis: Date.now() - from });
        } catch (error) {
          outcomes.push({ ok: false, millis: Date.now() - from, error: firstLines(error) });
          await testInfo.attach(`step-${i + 1}`, { body: await page.screenshot(), contentType: "image/png" }).catch(() => {});
        }
      }
    } finally {
      writeFileSync(join(meta.folder, "report.md"), report(meta, steps, outcomes, Date.now() - started));
      for (const context of watched) await context.finish();
      for (const context of contexts) await context.close();
    }
    const failed = outcomes.flatMap((o, i) => (o.ok ? [] : [`${i + 1}. ${steps[i].title}\n   ${o.error}`]));
    if (failed.length) throw new Error(`${failed.length} of ${steps.length} steps failed:\n${failed.join("\n")}`);
  });
}

function firstLines(error: unknown) {
  const text = (error instanceof Error ? error.message : String(error)).replace(/\u001b\[[0-9;]*m/g, "");
  return text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 60).join(" ").slice(0, Number(process.env.UAT_ERROR_LENGTH ?? 600));
}

const seconds = (millis: number) => `${(millis / 1000).toFixed(1)} s`;

function report(
  meta: { folder: string; title: string; purpose: string },
  steps: JourneyStep[],
  outcomes: Outcome[],
  millis: number,
) {
  const name = basename(meta.folder);
  const mark = (i: number) => (!outcomes[i] ? "⏳" : outcomes[i].ok ? "✅" : "❌");
  const passed = outcomes.filter((o) => o.ok).length;
  const failed = outcomes.length - passed;
  const result =
    passed === steps.length
      ? `✅ **PASS** (${passed} of ${steps.length} steps)`
      : `❌ **${failed ? "FAIL" : "INCOMPLETE"}** (${failed} failed, ${passed} of ${steps.length} passed)`;
  const node = (step: JourneyStep, i: number) => {
    const status = !outcomes[i] ? "pending" : !outcomes[i].ok ? "fail" : step.actor === "Setup" ? "setup" : "pass";
    return `    S${i + 1}["${mark(i)} ${i + 1} ${step.actor}: ${step.title.replace(/"/g, "'")}"]:::${status}`;
  };
  const failures = outcomes.flatMap((o, i) => (o.ok ? [] : [`- **${i + 1}. ${steps[i].title}** — ${o.error}`]));
  return `# ${meta.title} — UAT report

${meta.purpose}

_Written by [\`${name}.spec.ts\`](./${name}.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ${result} |
| **Date** | ${new Date().toISOString().slice(0, 10)} |
| **Duration** | ${seconds(millis)} |
| **Command** | \`npm run uat -- ${name}\` |
| **Stack** | Chromium, production web build, real API and Postgres 16 in Kubernetes, stand-in Paystack, email and photo storage |
| **Screenshots and trace** | \`npx playwright show-report\` (after a failed run) |

**Legend:** ✅ passed · ❌ failed · ⏳ not run · blue = setup, not part of acceptance

## Journey flow

\`\`\`mermaid
flowchart TD
    classDef pass fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef fail fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef setup fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

${steps.map(node).join("\n")}

    ${steps.map((_, i) => `S${i + 1}`).join(" --> ")}
\`\`\`

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
${steps
  .map(
    (step, i) =>
      `| ${i + 1} | ${step.actor} | ${step.title.replace(/\|/g, "\\|")} | ${mark(i)} | ${outcomes[i] ? seconds(outcomes[i].millis) : "—"} |`,
  )
  .join("\n")}
${failures.length ? `\n## Failures\n\n${failures.join("\n")}\n` : ""}`;
}
