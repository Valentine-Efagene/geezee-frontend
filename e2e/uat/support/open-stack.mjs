// `npm run uat:stack`: keeps the UAT stack open for quick re-runs, or for clicking around by hand.
import { startStack, urls } from "./stack.ts";

const stop = await startStack();
console.log(`UAT stack is up: ${urls.web}. Press Ctrl+C to stop it.`);
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => void stop().then(() => process.exit(0)));
