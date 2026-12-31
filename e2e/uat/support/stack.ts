// The UAT stack: the API, Postgres and stand-ins for Paystack, email and photo storage in the `geezee-test` Kubernetes
// namespace (see infra/k8s in the API repo), with a production web build on this machine in front of them.
// Playwright starts it for each run. `npm run uat:stack` keeps one open, and `UAT_REUSE_STACK=1 npm run uat` then uses it.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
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
  // The same as hostPorts in the chart's values.yaml. Always the same number of digits: the build has them baked in,
  // and copies of it are made by replacing them.
  const ports = { web: 3130 + slot, api: 3140 + slot, apiProcess: 3150 + slot, providers: 3160 + slot };
  const local = (port: number) => `http://127.0.0.1:${port}`;
  return {
    slot,
    ports,
    database: `geezee_uat${slot ? `_${slot}` : ""}`,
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
/** Each request the site makes to the API, one JSON object a line. */
export const actionsLog = join(webRoot, "coverage/uat/actions.jsonl");

/** Runs a script of the test stack. They refuse any cluster but the local one. */
const clusterScript = (name: string) => join(apiRoot, "infra/k8s/scripts", name);

export function sql(statement: string, { database } = stack) {
  return execFileSync("bash", [clusterScript("sql.sh"), database], { input: statement, encoding: "utf8" }).trim();
}

/** The only password the leak check knows. Also in the stand-ins' server.mjs. */
export const LEAKED_PASSWORD = "leaked-password-1";
/** Also in the chart's values.yaml. */
export const GOOGLE_CLIENT = "uat.apps.googleusercontent.com";

function recordAction(method: string, url: string, status: number) {
  if (method === "OPTIONS") return;
  mkdirSync(dirname(actionsLog), { recursive: true });
  appendFileSync(actionsLog, `${JSON.stringify({ method, path: url.split("?")[0], status })}\n`);
}

/** Stands in front of the API in the cluster, as API Gateway does when live. */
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

/** The current API code on new, empty databases, so nothing an earlier run left behind can affect this one. */
async function freshCluster(slots: number) {
  console.log("Preparing the API, databases and stand-ins in Kubernetes…");
  const child = run("cluster", "bash", [clusterScript("fresh.sh")], apiRoot, { TEST_SLOTS: String(slots) });
  const code = await new Promise((resolve) => child.once("exit", resolve));
  if (code !== 0) throw new Error(`The test stack did not start:\n${readFileSync(join(logs, "cluster.log"), "utf8").slice(-1500)}`);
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
  };
  const start = (child: ChildProcess) => {
    children.push(child);
    return child;
  };

  try {
    // First, because it fails if another run has these ports, before that run's databases are touched.
    for (const s of stacks) servers.push(await startApiFront(s));
    await freshCluster(slots);
    const [first] = stacks;
    // The build reads products from the API.
    if (process.env.UAT_SKIP_BUILD !== "1") await buildWeb(first);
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
