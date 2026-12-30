import { appendFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";

/** Adds one line to the UAT_RESULTS file as each journey finishes, so the spot runner can save it at once. */
export default class ResultsReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    // The test itself is declared in journey.ts, so its own location says nothing. The third title is the spec file.
    const journey = `uat/${basename(dirname(test.titlePath()[2]))}`;
    const when = new Date().toISOString().slice(0, 16).replace("T", " ");
    appendFileSync(process.env.UAT_RESULTS!, `${journey}\t${result.status === "passed" ? "PASS" : "FAIL"}\t${when}\n`);
  }
  printsToStdio() {
    return false;
  }
}
