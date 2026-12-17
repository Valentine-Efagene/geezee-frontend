import { sql, startStack, urls } from "./stack";
import { confirmationCode, OWNER, PASSWORD } from "./world";

/** Starts the stack, then adds what a live shop already has: delivery areas, collections and the owner's account. */
export default async function globalSetup() {
  const stop = process.env.UAT_REUSE_STACK === "1" ? async () => {} : await startStack();
  try {
    sql(`
      insert into geo_countries(code,name) values ('NG','Nigeria') on conflict do nothing;
      insert into geo_subdivisions(id,country_code,code,name)
        values ('ng-la','NG','LA','Lagos'),('ng-oy','NG','OY','Oyo') on conflict do nothing;
      insert into geo_localities(id,subdivision_id,name,geoname_id,latitude,longitude)
        values ('lekki','ng-la','Lekki',1,6.44,3.47),('ikeja','ng-la','Ikeja',2,6.6,3.35),('ibadan','ng-oy','Ibadan',3,7.38,3.9)
        on conflict do nothing;
      insert into collections(id,slug,name,sort_order)
        values ('c1','classic','Classic',1),('c2','elite','Elite',2) on conflict do nothing;
    `);
    const post = (path: string, body: object) =>
      fetch(`${urls.api}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    const exists = sql(`select count(*) from users where email='${OWNER}'`) !== "0";
    let tokens: Response;
    if (exists) {
      tokens = await post("/auth/token", { email: OWNER, password: PASSWORD });
    } else {
      await post("/auth/sign-up", { email: OWNER, password: PASSWORD, givenName: "Gee", familyName: "Zee" });
      tokens = await post("/auth/confirm-email", { email: OWNER, code: await confirmationCode(OWNER) });
    }
    if (!tokens.ok) throw new Error(`Could not create the owner: ${await tokens.text()}`);
    process.env.UAT_OWNER_TOKEN = ((await tokens.json()) as { accessToken: string }).accessToken;
  } catch (error) {
    await stop();
    throw error;
  }
  return stop;
}
