// What a UAT run covered: screens opened, API actions done through the site, PRD features, and browser code that ran.
// Written to `e2e/uat/coverage.md` after a full run.
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { BrowserContext, Page } from "@playwright/test";
import { actionsLog, stackOf, urls } from "./stack";

const folder = join(process.cwd(), "coverage/uat");
const screensLog = join(folder, "screens.jsonl");
const codeReport = join(folder, "code");
const site = urls.web;

const readLines = <T>(path: string): T[] =>
  existsSync(path) ? readFileSync(path, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as T) : [];

export function startCoverage() {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
}

/** Notes every screen and the code that ran on it. */
export function watchContext(context: BrowserContext) {
  const started = new Map<Page, Promise<unknown>>();
  context.on("page", (page) => {
    started.set(page, page.coverage.startJSCoverage({ resetOnNavigation: false }).catch(() => {}));
    const opened = (url: string) => {
      if (!url.startsWith(site)) return;
      appendFileSync(screensLog, `${JSON.stringify({ path: new URL(url).pathname, width: page.viewportSize()?.width })}\n`);
    };
    page.on("framenavigated", (frame) => frame === page.mainFrame() && opened(frame.url()));
    // Old addresses only redirect, so they are requested but never shown.
    page.on("request", (request) => request.isNavigationRequest() && request.frame() === page.mainFrame() && opened(request.url()));
  });
  return {
    async finish() {
      const { CoverageReport } = await import("monocart-coverage-reports");
      const report = new CoverageReport({ outputDir: codeReport, logging: "error" });
      for (const [page, ready] of started) {
        await ready;
        if (page.isClosed()) continue;
        const entries = await page.coverage.stopJSCoverage().catch(() => []);
        const own = entries.filter((entry) => entry.url.startsWith(`${site}/_next/static/`));
        // Every slot runs a copy of one build, so count them as one.
        const [here, first] = [new URL(site).host, new URL(stackOf(0).urls.web).host];
        const [api, firstApi] = [new URL(urls.api).host, new URL(stackOf(0).urls.api).host];
        const same = own.map((entry) => ({
          ...entry,
          url: entry.url.replace(here, first),
          source: entry.source?.replaceAll(here, first).replaceAll(api, firstApi),
        }));
        if (same.length) await report.add(same);
      }
    },
  };
}

// --- What there is to cover ------------------------------------------------------------------------------------------

function files(dir: string, match: (name: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path, match) : match(entry.name) ? [path] : [];
  });
}

/** `app/(storefront)/products/[slug]/page.tsx` is the screen `/products/[slug]`. */
function screens() {
  return files("app", (name) => name === "page.tsx")
    .map((path) => `/${relative("app", path).split("/").slice(0, -1).filter((part) => !part.startsWith("(")).join("/")}`)
    .sort();
}

function endpoints() {
  const api = join(process.env.UAT_API_DIR ?? "../api", "src/main/java/com/geezee/api");
  const found: { method: string; path: string }[] = [];
  for (const file of files(api, (name) => name.endsWith("Controller.java") && !CALLED_BY_CLAUDE.includes(name))) {
    const source = readFileSync(file, "utf8");
    const [head] = source.split(/\bclass\s/, 1);
    const base = head.match(/@RequestMapping\("([^"]*)"\)/)?.[1] ?? "";
    for (const [, verb, path = ""] of source.matchAll(/@(Get|Post|Put|Patch|Delete)Mapping(?:\((?:value\s*=\s*)?\{?"([^"]*)")?/g)) {
      const full = `/${[base, path].join("/").split("/").filter(Boolean).join("/")}`;
      if (!NOT_FOR_THE_SITE.some((prefix) => full.startsWith(prefix))) found.push({ method: verb.toUpperCase(), path: full });
    }
  }
  return found.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
}

/** Called by Paystack, AWS or developers, never by a screen. The API's own e2e suite covers them. */
const NOT_FOR_THE_SITE = ["/webhooks", "/health", "/docs", "/swagger-ui"];

/** Claude calls these itself. The API's own e2e suite and the Claude journey cover them. */
const CALLED_BY_CLAUDE = ["ClaudeMcpController.java", "ClaudeOAuthController.java"];

/**
 * Working endpoints that no screen uses, each with why. The dashboard saves a product in one request, so it has no need
 * of the ones that change a single part. The API suite tests them all.
 */
const NO_SCREEN: Record<string, string> = {
  "POST /admin/products/{id}/variants": "the product form saves all variants together",
  "PATCH /admin/products/{id}/variants/{variantId}": "the product form saves all variants together",
  "DELETE /admin/products/{id}/variants/{variantId}": "the product form saves all variants together",
  "POST /admin/products/{id}/collections": "the product form saves collections with the product",
  "GET /orders/by-reference/{reference}": "the order page asks with POST /orders/view, which keeps the phone out of the address",
  "GET /collections": "the shop menu lists its two ranges, Classic and Elite, itself",
};

const pattern = (route: string) =>
  new RegExp(`^${route.replace(/\[[^\]]+\]|\{[^}]+\}/g, "[^/]+")}/?$`);
const parameters = (route: string) => (route.match(/[[{]/g) ?? []).length;

/** The route a path belongs to: `/admin/catalog/new` is not `/admin/catalog/[id]`. */
function routeOf<T>(routes: T[], text: (route: T) => string, path: string) {
  return routes
    .filter((route) => pattern(text(route)).test(path))
    .sort((a, b) => parameters(text(a)) - parameters(text(b)))[0];
}

const percent = (done: number, all: number) => `${all ? Math.floor((1000 * done) / all) / 10 : 100}%`;
const tick = (ok: boolean) => (ok ? "✅" : "❌");

export async function writeCoverageReport(fullRun: boolean) {
  const allScreens = screens();
  const phone = new Set<string>();
  const desktop = new Set<string>();
  for (const { path, width } of readLines<{ path: string; width: number }>(screensLog)) {
    const screen = routeOf(allScreens, (s) => s, path);
    if (screen) (width < 768 ? phone : desktop).add(screen);
  }
  const opened = allScreens.filter((s) => phone.has(s) || desktop.has(s));

  const allActions = endpoints();
  const key = (a: { method: string; path: string }) => `${a.method} ${a.path}`;
  const done = new Set<string>();
  for (const hit of readLines<{ method: string; path: string; status: number }>(actionsLog)) {
    if (hit.status >= 400) continue;
    const action = routeOf(allActions.filter((a) => a.method === hit.method), (a) => a.path, hit.path);
    if (action) done.add(key(action));
  }
  const reachable = allActions.filter((a) => !NO_SCREEN[key(a)]);
  const reached = reachable.filter((a) => done.has(key(a)));

  const code = await codeCoverage();
  const summary = [
    `Screens opened: ${opened.length} of ${allScreens.length} (${percent(opened.length, allScreens.length)})`,
    `Screens checked on a phone: ${phone.size} of ${allScreens.length} (${percent(phone.size, allScreens.length)})`,
    `API actions done through the site: ${reached.length} of ${reachable.length} (${percent(reached.length, reachable.length)})`,
    `Browser code run: ${code.lines}% of lines, ${code.functions}% of functions, ${code.branches}% of branches`,
  ];
  console.log(`\nCoverage\n  ${summary.join("\n  ")}\n`);
  const missing = [
    ...allScreens.filter((s) => !opened.includes(s)).map((s) => `screen ${s}`),
    ...reachable.filter((a) => !done.has(key(a))).map((a) => `action ${key(a)}`),
  ];
  if (missing.length) console.log(`  Not covered:\n    ${missing.join("\n    ")}\n`);
  // One journey on its own covers little, and would overwrite the full picture.
  if (!fullRun) return;

  writeFileSync(
    "e2e/uat/coverage.md",
    `# UAT coverage

_Written by every full \`npm run uat\`. Do not edit by hand._

| What | Covered |
| ---- | ------- |
${summary.map((line) => `| ${line.replace(": ", " | ")} |`).join("\n")}

Browser code is what runs in the shopper's or owner's browser. Pages built on the server are counted under screens.

## Screens

| Screen | Desktop | Phone |
| ------ | ------- | ----- |
${allScreens.map((s) => `| \`${s}\` | ${tick(desktop.has(s))} | ${tick(phone.has(s))} |`).join("\n")}

## API actions done through the site

| Action | Done |
| ------ | ---- |
${reachable.map((a) => `| \`${key(a)}\` | ${tick(done.has(key(a)))} |`).join("\n")}

Not used by any screen, and tested by the API's own suite instead:

${Object.entries(NO_SCREEN).map(([action, why]) => `- \`${action}\`: ${why}`).join("\n")}

## Browser code with the most left to run

| File | Lines run | Not run |
| ---- | --------- | ------- |
${code.files.map((f) => `| \`${f.path}\` | ${f.percent}% | ${f.uncovered} |`).join("\n")}
`,
  );
  if (missing.length) throw new Error(`Every screen and action must be covered. Missing: ${missing.join(", ")}`);
}

type FileCoverage = { path: string; percent: number; uncovered: number };

async function codeCoverage() {
  const { CoverageReport } = await import("monocart-coverage-reports");
  const none = { lines: 0, functions: 0, branches: 0, files: [] as FileCoverage[] };
  const report = new CoverageReport({
    outputDir: codeReport,
    reports: ["v8", "json-summary", "lcovonly"],
    logging: "error",
    sourceFilter: (path: string) => /(^|\/)(app|components|lib)\/.+\.tsx?$/.test(path) && !path.includes("node_modules"),
  });
  const results = await report.generate();
  if (!results) return none;
  const pct = (metric: { pct: number | "" } | undefined) => Number(metric?.pct || 0);
  return {
    lines: pct(results.summary.lines),
    functions: pct(results.summary.functions),
    branches: pct(results.summary.branches),
    files: results.files
      .map((f) => ({
        path: f.sourcePath,
        percent: pct(f.summary.lines),
        uncovered: Number(f.summary.lines?.uncovered ?? 0),
      }))
      .filter((f) => f.uncovered > 0)
      .sort((a, b) => b.uncovered - a.uncovered)
      .slice(0, 25),
  };
}
