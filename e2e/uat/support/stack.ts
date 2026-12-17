// The UAT stack: throwaway Postgres, the real API, a production web build, and stand-ins for Paystack, email and photo storage.
// Playwright starts it for each run. `npm run uat:stack` keeps one open, and `UAT_REUSE_STACK=1 npm run uat` then uses it.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createHmac, randomInt } from "node:crypto";
import { createServer, type Server } from "node:http";
import { join } from "node:path";
import { createWriteStream, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// npm scripts always run from the web folder.
const webRoot = process.cwd();
const apiRoot = process.env.UAT_API_DIR ?? join(webRoot, "../api");
const logs = join(webRoot, "test-results/stack");

export const ports = { postgres: 55436, api: 30012, providers: 30098, web: 3105 };
export const urls = {
  api: `http://127.0.0.1:${ports.api}`,
  providers: `http://127.0.0.1:${ports.providers}`,
  web: `http://127.0.0.1:${ports.web}`,
  media: "https://uat.cloudfront.net",
};
export const database = { container: "geezee-web-uat", name: "geezee_uat" };
const paystackSecret = "sk_test_fake_uat_only";

export function sql(statement: string) {
  return execFileSync(
    "docker",
    ["exec", "-i", database.container, "psql", "-U", "geezee", "-d", database.name, "-qAt", "-v", "ON_ERROR_STOP=1"],
    { input: statement, encoding: "utf8" },
  ).trim();
}

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;
const page = (title: string, body: string) =>
  `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>${title}</title>` +
  `<body style="font:16px system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem">${body}</body></html>`;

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
function startProviders(): Promise<Server> {
  const payments = new Map<string, Payment>();
  const mails: { to: string; subject: string; html: string }[] = [];
  const files = new Map<string, { type?: string; body: Buffer }>();

  async function webhook(event: string, status: string, payment: Payment) {
    const body = JSON.stringify({
      event,
      data: {
        id: payment.id,
        status,
        reference: payment.reference,
        amount: payment.amount,
        metadata: payment.metadata,
      },
    });
    const response = await fetch(`${urls.api}/webhooks/paystack`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-paystack-signature": createHmac("sha512", paystackSecret).update(body).digest("hex"),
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
        return json(200, { status: true, data: { id: payment.id, status: payment.status, amount: payment.amount } });
      }
      if (pathname === "/settlement") return json(200, { status: true, data: [], meta: { pageCount: 1 } });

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

export async function startStack() {
  const children: ChildProcess[] = [];
  let providers: Server | undefined;
  const stop = async () => {
    for (const child of children) {
      try {
        if (child.pid) process.kill(-child.pid, "SIGTERM");
      } catch {
        // Already gone.
      }
    }
    providers?.closeAllConnections();
    providers?.close();
    try {
      execFileSync("docker", ["rm", "-f", database.container], { stdio: "ignore" });
    } catch {
      // Already gone.
    }
  };

  try {
    providers = await startProviders();
    execFileSync("docker", [
      "run", "-d", "--name", database.container, "--tmpfs", "/var/lib/postgresql/data",
      "-p", `127.0.0.1:${ports.postgres}:5432`,
      "-e", "POSTGRES_USER=geezee", "-e", "POSTGRES_PASSWORD=geezee", "-e", `POSTGRES_DB=${database.name}`,
      "postgres:16-alpine",
    ], { stdio: "ignore" });
    for (let i = 0; i < 60; i++) {
      try {
        // Over TCP: the image's first-boot server only listens on the socket.
        execFileSync("docker", ["exec", database.container, "pg_isready", "-q", "-h", "127.0.0.1", "-U", "geezee"], { stdio: "ignore" });
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    const api = run("api", "mvn", ["-q", "spring-boot:run"], apiRoot, {
      DATABASE_URL: `postgresql://geezee:geezee@127.0.0.1:${ports.postgres}/${database.name}`,
      SPRING_FLYWAY_ENABLED: "true",
      SPRING_PROFILES_ACTIVE: "",
      STAGE: "uat",
      PORT: String(ports.api),
      JWT_SECRET: "uat-only-signing-secret-32-bytes-long",
      JWT_ACCESS_TTL: "12h",
      AUTH_SCRYPT_LOG_N: "14",
      AUTH_REQUIRE_EMAIL_VERIFICATION: "true",
      ADMIN_EMAILS: "owner@geezee.test",
      CORS_ORIGINS: urls.web,
      PAYSTACK_SECRET_KEY: paystackSecret,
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
    children.push(api);
    await waitFor(`${urls.api}/health/ready`, "The API", api);

    const env = {
      NODE_ENV: "production",
      NEXT_DIST_DIR: ".next/uat",
      NEXT_PUBLIC_API_URL: urls.api,
      NEXT_PUBLIC_SITE_URL: urls.web,
    };
    if (process.env.UAT_SKIP_BUILD !== "1") {
      // Next points these at whichever folder it built last. Put them back, so a test run leaves no changes.
      const rewritten = ["tsconfig.json", "next-env.d.ts"].map((name) => join(webRoot, name));
      const originals = rewritten.map((path) => readFileSync(path));
      const build = run("web-build", "npx", ["next", "build"], webRoot, env);
      const code = await new Promise((resolve) => build.once("exit", resolve));
      rewritten.forEach((path, i) => writeFileSync(path, originals[i]));
      if (code !== 0) throw new Error(`next build failed. See ${logs}/web-build.log`);
    }
    const web = run("web", "npx", ["next", "start", "-H", "127.0.0.1", "-p", String(ports.web)], webRoot, env);
    children.push(web);
    await waitFor(urls.web, "The web app", web);
    return stop;
  } catch (error) {
    await stop();
    throw error;
  }
}
