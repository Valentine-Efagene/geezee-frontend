import { sql, SLOTS, stackOf, startStack } from "./stack";
import { startCoverage, writeCoverageReport } from "./coverage";
import { confirmationCode, OWNER, PASSWORD } from "./world";

/** Starts a stack for each worker, then adds what a live shop already has: delivery areas, collections and the owner. */
export default async function globalSetup() {
  const reuse = process.env.UAT_REUSE_STACK === "1";
  const slots = reuse ? 1 : SLOTS;
  startCoverage();
  const stop = reuse ? async () => {} : await startStack(slots);
  try {
    await Promise.all(Array.from({ length: slots }, (_, slot) => openShop(slot)));
  } catch (error) {
    await stop();
    throw error;
  }
  // `npm run uat -- account` names a journey, so it is not a full run.
  const fullRun = !process.argv.slice(2).some((arg) => arg !== "test" && !arg.startsWith("-"));
  return async () => {
    try {
      await writeCoverageReport(fullRun);
    } finally {
      // It throws when something was missed, and servers left running would block the next run.
      await stop();
    }
  };
}

async function openShop(slot: number) {
  const stack = stackOf(slot);
  sql(`
    insert into geo_countries(code,name) values ('NG','Nigeria') on conflict do nothing;
    insert into geo_subdivisions(id,country_code,code,name)
      values ('ng-la','NG','LA','Lagos'),('ng-oy','NG','OY','Oyo') on conflict do nothing;
    insert into geo_localities(id,subdivision_id,name,geoname_id,latitude,longitude)
      values ('lekki','ng-la','Lekki',1,6.44,3.47),('ikeja','ng-la','Ikeja',2,6.6,3.35),('ibadan','ng-oy','Ibadan',3,7.38,3.9)
      on conflict do nothing;
    insert into collections(id,slug,name,sort_order)
      values ('c1','classic','Classic',1),('c2','elite','Elite',2) on conflict do nothing;
  `, stack);
  const post = (path: string, body: object) =>
    fetch(`${stack.urls.apiDirect}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const exists = sql(`select count(*) from users where email='${OWNER}'`, stack) !== "0";
  let tokens: Response;
  if (exists) {
    tokens = await post("/auth/token", { email: OWNER, password: PASSWORD });
  } else {
    await post("/auth/sign-up", { email: OWNER, password: PASSWORD, phone: "08031234567", givenName: "Gee", familyName: "Zee" });
    tokens = await post("/auth/confirm-email", { email: OWNER, code: await confirmationCode(OWNER, stack.urls.providers) });
  }
  if (!tokens.ok) throw new Error(`Could not create the owner: ${await tokens.text()}`);
  process.env[`UAT_OWNER_TOKEN_${slot}`] = ((await tokens.json()) as { accessToken: string }).accessToken;
}
