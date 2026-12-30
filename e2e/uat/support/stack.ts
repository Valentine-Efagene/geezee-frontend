// The UAT stack: throwaway Postgres, the real API, a production web build, and stand-ins for Paystack, email and photo storage.
// Playwright starts it for each run. `npm run uat:stack` keeps one open, and `UAT_REUSE_STACK=1 npm run uat` then uses it.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createHash, createHmac, createSign, generateKeyPairSync, randomInt } from "node:crypto";
import { createServer, request, type Server } from "node:http";
import { dirname, join } from "node:path";
import { appendFileSync, cpSync, createWriteStream, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// npm scripts always run from the web folder.
const webRoot = process.cwd();
const apiRoot = process.env.UAT_API_DIR ?? join(webRoot, "../api");
const logs = join(webRoot, "test-results/stack");

/** How many journeys run side by side. Each has its own database, API and site, so they cannot disturb each other. */
export const SLOTS = Number(process.env.UAT_WORKERS ?? 3);

/** Addresses of one slot. Slot 0 is the one `npm run uat:stack` opens. */
export function stackOf(slot: number) {
  // Always the same number of digits: the build has them baked in, and copies of it are made by replacing them.
  const ports = { postgres: 55436 + slot, api: 30012 + slot * 100, apiProcess: 30013 + slot * 100, providers: 30098 + slot * 100, web: 3105 + slot * 100 };
  const local = (port: number) => `http://127.0.0.1:${port}`;
  return {
    slot,
    ports,
    container: `geezee-web-uat${slot ? `-${slot}` : ""}`,
    distDir: `.next/uat${slot ? `-${slot}` : ""}`,
    urls: {
      /** What the site calls. It passes everything on to the API, and notes each request for the coverage report. */
      api: local(ports.api),
      /** The API itself, for setup and Paystack, so what they do is not counted as done through the site. */
      apiDirect: local(ports.apiProcess),
      providers: local(ports.providers),
      web: local(ports.web),
      media: "https://uat.cloudfront.net",
    },
  };
}
type Stack = ReturnType<typeof stackOf>;
/** This worker's stack. Playwright numbers its workers. */
export const stack = stackOf(Number(process.env.TEST_PARALLEL_INDEX ?? 0));
export const urls = stack.urls;
const databaseName = "geezee_uat";

/** Each request the site makes to the API, one JSON object a line. */
export const actionsLog = join(webRoot, "coverage/uat/actions.jsonl");
const paystackApiSecret = "rk_test_fake_uat_only";
const paystackWebhookSecret = "whsec_fake_uat_only";

function paystackSignatureHeader(body: string): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const digest = createHmac("sha512", paystackWebhookSecret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  return `t=${timestamp},v1=whk_uat:${digest}`;
}

export function sql(statement: string, { container } = stack) {
  return execFileSync(
    "docker",
    ["exec", "-i", container, "psql", "-U", "geezee", "-d", databaseName, "-qAt", "-v", "ON_ERROR_STOP=1"],
    { input: statement, encoding: "utf8" },
  ).trim();
}

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;
const page = (title: string, body: string) =>
  `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>${title}</title>` +
  `<body style="font:16px system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem">${body}</body></html>`;

type Refund = { id: number; reference: string; transaction: number; amount: number; currency: string; status: string };

type Payment = {
  id: number;
  status: string;
  reference: string;
  amount: number;
  email: string;
  callback_url: string;
  metadata: unknown;
};

/** Paystack, Amazon SES and S3, as far as the API and the browser can tell. */
const google = generateKeyPairSync("rsa", { modulusLength: 2048 });
/** The only password the leak check knows. */
export const LEAKED_PASSWORD = "leaked-password-1";
export const GOOGLE_CLIENT = "uat.apps.googleusercontent.com";

/** What Google's button hands the browser once someone picks their account. */
function googleToken(email: string) {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${part({ alg: "RS256", kid: "uat" })}.${part({
    iss: "https://accounts.google.com", aud: GOOGLE_CLIENT, sub: `google-${email}`, email, email_verified: true, name: "Tola Ade",
    exp: Math.floor(Date.now() / 1000) + 600,
  })}`;
  return `${body}.${createSign("RSA-SHA256").update(body).sign(google.privateKey, "base64url")}`;
}

function startProviders({ ports, urls }: Stack): Promise<Server> {
  const payments = new Map<string, Payment>();
  const mails: { to: string; subject: string; html: string }[] = [];
  const refunds: Refund[] = [];
  const payouts: object[] = [];
  /** Payments and refunds that an earlier payout already covered. */
  const paidOut = new Set<Payment | Refund>();
  const files = new Map<string, { type?: string; body: Buffer }>();

  const feeOf = (payment: Payment) => Math.round(payment.amount * 0.015);
  const webhook = (event: string, status: string, payment: Payment) =>
    tellShop(event, {
      id: payment.id,
      status,
      reference: payment.reference,
      amount: payment.amount,
      fees: status === "success" ? feeOf(payment) : null,
      metadata: payment.metadata,
    });

  async function tellShop(event: string, data: object) {
    const body = JSON.stringify({ event, data });
    const response = await fetch(`${urls.apiDirect}/webhooks/paystack`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Paystack-Signature": paystackSignatureHeader(body),
      },
      body,
    });
    if (!response.ok) throw new Error(`Webhook answered ${response.status}`);
  }

  function payPage(payment: Payment, notice = "") {
    return page(
      "Paystack Checkout",
      `<h1>Pay ${naira(payment.amount)}</h1><p>${payment.email}</p>${notice ? `<p role="alert">${notice}</p>` : ""}` +
        `<form method="post"><button name="card" value="good">Pay with a good card</button> ` +
        `<button name="card" value="bad">Pay with a declined card</button> ` +
        `<button name="card" value="late">Pay, but tell the shop late</button></form>`,
    );
  }

  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url ?? "/", urls.providers);
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    const json = (status: number, body: unknown) =>
      res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
    const html = (status: number, body: string) => res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" }).end(body);

    try {
      if (pathname === "/transaction/initialize") {
        const body = JSON.parse(raw.toString());
        if (payments.has(body.reference)) {
          return json(400, { status: false, message: "Duplicate Transaction Reference", code: "duplicate_reference" });
        }
        payments.set(body.reference, { ...body, id: randomInt(1e9), status: "abandoned" });
        return json(200, {
          status: true,
          data: { authorization_url: `${urls.providers}/pay/${body.reference}`, reference: body.reference },
        });
      }
      if (pathname.startsWith("/transaction/verify/")) {
        const payment = payments.get(pathname.split("/").pop() ?? "");
        if (!payment) return json(404, { status: false, message: "Transaction reference not found." });
        return json(200, { status: true, data: { id: payment.id, status: payment.status, amount: payment.amount, fees: feeOf(payment) } });
      }
      if (pathname === "/settlement") return json(200, { status: true, data: payouts, meta: { pageCount: 1 } });
      if (pathname === "/payout") {
        // Paystack pays out everything paid since the last payout, less its fee and any refunds.
        const sales = [...payments.values()].filter((p) => p.status === "success" && !paidOut.has(p));
        const returned = refunds.filter((r) => r.status !== "failed" && !paidOut.has(r));
        for (const item of [...sales, ...returned]) paidOut.add(item);
        const total = sales.reduce((sum, p) => sum + p.amount, 0);
        const deducted = returned.reduce((sum, r) => sum + r.amount, 0);
        const fees = sales.reduce((sum, p) => sum + feeOf(p), 0);
        payouts.unshift({
          id: randomInt(1e9), status: "success", total_processed: total, total_fees: fees, total_amount: total - fees,
          effective_amount: total - fees - deducted, deductions: deducted || null,
        });
        return json(200, { total, fees, deducted });
      }
      if (pathname === "/refund" && req.method === "POST") {
        const body = JSON.parse(raw.toString());
        const payment = [...payments.values()].find((p) => String(p.id) === body.transaction || p.reference === body.transaction);
        if (!payment) return json(404, { status: false, message: "Transaction not found" });
        if (refunds.some((r) => r.reference === body.reference)) {
          return json(409, { status: false, message: `A refund with reference ${body.reference} already exists` });
        }
        const refund = { id: randomInt(1e9), reference: body.reference, transaction: payment.id, amount: body.amount, currency: "NGN", status: "pending" };
        refunds.push(refund);
        return json(200, { status: true, message: "Refund has been queued for processing", data: refund });
      }
      if (pathname === "/refund") {
        const reference = new URL(req.url ?? "/", urls.providers).searchParams.get("reference");
        return json(200, { status: true, data: refunds.filter((r) => !reference || r.reference === reference), meta: { pageCount: 1 } });
      }
      if (pathname === "/refunds/finish") {
        // As Paystack documents it: the event names the payment, not the refund.
        const waiting = refunds.filter((r) => r.status === "pending");
        for (const refund of waiting) {
          refund.status = "processed";
          const payment = [...payments.values()].find((p) => p.id === refund.transaction);
          await tellShop("refund.processed", {
            status: "processed", transaction_reference: payment?.reference, refund_reference: String(randomInt(1e9)),
            amount: String(refund.amount), currency: "NGN",
          });
        }
        return json(200, { finished: waiting.length });
      }
      if (pathname === "/reset") {
        refunds.length = 0;
        payments.clear();
        payouts.length = 0;
        paidOut.clear();
        mails.length = 0;
        return json(200, { ok: true });
      }

      if (pathname.startsWith("/pay/")) {
        const payment = payments.get(pathname.split("/").pop() ?? "");
        if (!payment) return html(404, page("Paystack", "Unknown payment"));
        if (req.method === "GET") return html(200, payPage(payment));
        const card = new URLSearchParams(raw.toString()).get("card");
        if (card === "bad") {
          payment.status = "failed";
          await webhook("charge.failed", "failed", payment);
          return html(200, payPage(payment, "Your card was declined. Try another card."));
        }
        payment.status = "success";
        // "late" never sends it, so the order can only be confirmed by asking Paystack.
        if (card !== "late") await webhook("charge.success", "success", payment);
        return res
          .writeHead(303, {
            Location: `${payment.callback_url}?trxref=${payment.reference}&reference=${payment.reference}`,
          })
          .end();
      }

      if (pathname === "/v2/email/outbound-emails") {
        const body = JSON.parse(raw.toString());
        mails.unshift({
          to: body.Destination.ToAddresses.join(",").toLowerCase(),
          subject: body.Content.Simple.Subject.Data,
          html: body.Content.Simple.Body.Html.Data,
        });
        return json(200, { MessageId: `uat-${mails.length}` });
      }
      if (pathname.startsWith("/inbox/")) {
        const to = decodeURIComponent(pathname.slice("/inbox/".length)).toLowerCase();
        const mail = mails.find((m) => m.to === to);
        return html(
          200,
          page("Inbox", mail ? `<h1>${mail.subject}</h1><article>${mail.html}</article>` : "<p>No email yet</p>"),
        );
      }

      // Photo storage: the dashboard PUTs to a presigned S3 URL from the browser.
      if (pathname.startsWith("/geezee-uat/")) {
        const key = pathname.slice("/geezee-uat/".length);
        const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" };
        if (req.method === "PUT") files.set(key, { type: req.headers["content-type"], body: raw });
        const file = files.get(key);
        if (req.method !== "GET") return res.writeHead(200, cors).end();
        return file ? res.writeHead(200, { ...cors, "Content-Type": file.type ?? "image/png" }).end(file.body) : res.writeHead(404, cors).end();
      }
      if (pathname.startsWith("/range/")) {
        const hash = createHash("sha1").update(LEAKED_PASSWORD).digest("hex").toUpperCase();
        return html(200, hash.startsWith(pathname.slice("/range/".length)) ? `${hash.slice(5)}:3` : "");
      }
      if (pathname === "/google-keys") {
        return json(200, { keys: [{ ...google.publicKey.export({ format: "jwk" }), kid: "uat", alg: "RS256", use: "sig" }] });
      }
      if (pathname.startsWith("/google-token/")) return html(200, googleToken(decodeURIComponent(pathname.split("/").pop()!)));
      if (pathname === "/health") return json(200, { ok: true });
      return json(404, { message: "Not found" });
    } catch (error) {
      console.error("UAT providers:", error);
      json(500, { message: String(error) });
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(ports.providers, "127.0.0.1", () => resolve(server));
  });
}

function recordAction(method: string, url: string, status: number) {
  if (method === "OPTIONS") return;
  mkdirSync(dirname(actionsLog), { recursive: true });
  appendFileSync(actionsLog, `${JSON.stringify({ method, path: url.split("?")[0], status })}\n`);
}

/** Stands in front of the API, as API Gateway does when live. */
function startApiFront({ ports }: Stack): Promise<Server> {
  let down = false;
  const server = createServer((req, res) => {
    // For journeys about an outage.
    if (req.url?.startsWith("/__uat/")) {
      down = req.url === "/__uat/down";
      return res.writeHead(204).end();
    }
    if (down) return res.destroy();
    const upstream = request(
      { host: "127.0.0.1", port: ports.apiProcess, path: req.url, method: req.method, headers: req.headers },
      (answer) => {
        recordAction(req.method ?? "", req.url ?? "", answer.statusCode ?? 0);
        res.writeHead(answer.statusCode ?? 502, answer.headers);
        answer.pipe(res);
      },
    );
    upstream.on("error", () => res.headersSent ? res.destroy() : res.writeHead(502).end());
    req.pipe(upstream);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(ports.api, "127.0.0.1", () => resolve(server));
  });
}

async function waitFor(url: string, what: string, child: ChildProcess) {
  for (let i = 0; i < 240; i++) {
    if (child.exitCode != null) break;
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`${what} did not start. See ${logs}`);
}

function run(name: string, command: string, args: string[], cwd: string, env: Record<string, string>) {
  mkdirSync(logs, { recursive: true });
  const log = createWriteStream(join(logs, `${name}.log`));
  const child = spawn(command, args, { cwd, env: { ...process.env, ...env } as NodeJS.ProcessEnv, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  return child;
}

function startDatabase({ ports, container }: Stack) {
  execFileSync("docker", [
    "run", "-d", "--name", container, "--tmpfs", "/var/lib/postgresql/data",
    "-p", `127.0.0.1:${ports.postgres}:5432`,
    "-e", "POSTGRES_USER=geezee", "-e", "POSTGRES_PASSWORD=geezee", "-e", `POSTGRES_DB=${databaseName}`,
    "postgres:16-alpine",
  ], { stdio: "ignore" });
}

async function databaseReady({ container }: Stack) {
  for (let i = 0; i < 60; i++) {
    try {
      // Over TCP: the image's first-boot server only listens on the socket.
      execFileSync("docker", ["exec", container, "pg_isready", "-q", "-h", "127.0.0.1", "-U", "geezee"], { stdio: "ignore" });
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

function startApi({ slot, ports, urls }: Stack) {
  // They share one build folder, so only the first compiles: two at once delete each other's classes.
  const compiled = slot ? ["-Dmaven.main.skip=true", "-Dmaven.test.skip=true"] : [];
  return run(`api-${slot}`, "mvn", ["-q", ...compiled, "spring-boot:run"], apiRoot, {
    DATABASE_URL: `postgresql://geezee:geezee@127.0.0.1:${ports.postgres}/${databaseName}`,
    SPRING_FLYWAY_ENABLED: "true",
    SPRING_PROFILES_ACTIVE: "",
    STAGE: "uat",
    PORT: String(ports.apiProcess),
    JWT_SECRET: "uat-only-signing-secret-32-bytes-long",
    JWT_ACCESS_TTL: "12h",
    AUTH_SCRYPT_LOG_N: "14",
    AUTH_REQUIRE_EMAIL_VERIFICATION: "true",
    ADMIN_EMAILS: "owner@geezee.test",
    GOOGLE_CLIENT_ID: GOOGLE_CLIENT,
    GOOGLE_KEYS_URL: `${urls.providers}/google-keys`,
    PWNED_PASSWORDS_URL: urls.providers,
    CORS_ORIGINS: urls.web,
    PAYSTACK_SECRET_KEY: paystackApiSecret,
    PAYSTACK_WEBHOOK_SIGNING_SECRET: paystackWebhookSecret,
    PAYSTACK_API_URL: urls.providers,
    CHECKOUT_CALLBACK_BASE_URL: urls.web,
    STORE_FRONT_URL: urls.web,
    EMAIL_ENABLED: "true",
    EMAIL_REPLY_TO: "",
    MEDIA_BUCKET: "geezee-uat",
    MEDIA_CDN_BASE_URL: urls.media,
    AWS_ACCESS_KEY_ID: "fake",
    AWS_SECRET_ACCESS_KEY: "fake",
    AWS_SESSION_TOKEN: "",
    AWS_ENDPOINT_URL_SESV2: urls.providers,
    AWS_ENDPOINT_URL_S3: urls.providers,
  });
}

const webEnv = ({ distDir, urls }: Stack) => ({
  NODE_ENV: "production",
  NEXT_DIST_DIR: distDir,
  NEXT_PUBLIC_API_URL: urls.api,
  NEXT_PUBLIC_SITE_URL: urls.web,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: GOOGLE_CLIENT,
  UAT_SOURCE_MAPS: "1",
});

async function buildWeb(first: Stack) {
  // Next points these at whichever folder it built last. Put them back, so a test run leaves no changes.
  const rewritten = ["tsconfig.json", "next-env.d.ts"].map((name) => join(webRoot, name));
  const originals = rewritten.map((path) => readFileSync(path));
  const build = run("web-build", "npx", ["next", "build"], webRoot, webEnv(first));
  const code = await new Promise((resolve) => build.once("exit", resolve));
  rewritten.forEach((path, i) => writeFileSync(path, originals[i]));
  if (code !== 0) throw new Error(`next build failed. See ${logs}/web-build.log`);
}

/** The build has its addresses baked in. Copying it with new ones takes a second; building again takes a minute. */
function copyBuild(from: Stack, to: Stack) {
  const target = join(webRoot, to.distDir);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(webRoot, from.distDir), target, { recursive: true, filter: (path) => !path.endsWith(`${from.distDir}/cache`) });
  const swaps = [
    [`127.0.0.1:${from.ports.api}`, `127.0.0.1:${to.ports.api}`],
    [`127.0.0.1:${from.ports.web}`, `127.0.0.1:${to.ports.web}`],
  ];
  for (const entry of readdirSync(target, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.(js|json|html|rsc|body|meta|map|txt)$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const text = readFileSync(path, "utf8");
    const swapped = swaps.reduce((t, [a, b]) => t.replaceAll(a, b), text);
    if (swapped !== text) writeFileSync(path, swapped);
  }
}

export async function startStack(slots = 1) {
  const stacks = Array.from({ length: slots }, (_, slot) => stackOf(slot));
  const children: ChildProcess[] = [];
  const servers: Server[] = [];
  const stop = async () => {
    for (const child of children) {
      try {
        if (child.pid) process.kill(-child.pid, "SIGTERM");
      } catch {
        // Already gone.
      }
    }
    for (const server of servers) {
      server.closeAllConnections();
      server.close();
    }
    for (const { container } of stacks) {
      try {
        execFileSync("docker", ["rm", "-f", container], { stdio: "ignore" });
      } catch {
        // Already gone.
      }
    }
  };
  const start = (child: ChildProcess) => {
    children.push(child);
    return child;
  };

  try {
    for (const s of stacks) servers.push(await startProviders(s), await startApiFront(s));
    for (const s of stacks) startDatabase(s);
    await Promise.all(stacks.map(databaseReady));

    // The first API compiles the code, and the build reads products from it. The others can start once both are done.
    const [first, ...others] = stacks;
    await waitFor(`${first.urls.apiDirect}/health/ready`, "The API", start(startApi(first)));
    const otherApis = Promise.all(others.map((s) => waitFor(`${s.urls.apiDirect}/health/ready`, "The API", start(startApi(s)))));
    if (process.env.UAT_SKIP_BUILD !== "1") await buildWeb(first);
    await otherApis;
    await Promise.all(stacks.map((s) => {
      if (s.slot) copyBuild(first, s);
      const web = run(`web-${s.slot}`, "npx", ["next", "start", "-H", "127.0.0.1", "-p", String(s.ports.web)], webRoot, webEnv(s));
      return waitFor(s.urls.web, "The web app", start(web));
    }));
    return stop;
  } catch (error) {
    await stop();
    throw error;
  }
}
