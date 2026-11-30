/**
 * `wasit demo`: what Wasit's checks say, against paywalls that ship with it.
 *
 * Nothing to set up: no wallet, no key, no project, no network beyond this
 * machine. It starts the three paywalls below on the loopback address (the
 * paywalls of `wasit serve`, in modes whose challenge is what a read-only check
 * reads), runs the read-only checks of x402 (X402-01 to X402-05) against each,
 * prints them as `wasit test` does, and stops. The checks that pay need a key
 * and a service of yours, and are not part of it. The server never settles and
 * never forwards anything: it receives no payment, because the read-only checks
 * send none.
 */

import type { AddressInfo } from "node:net";

import { runX402ReadChecks, type CheckResult } from "@wasit-dev/core";

import { createServeServer, type ServeMode } from "./serve.js";

/**
 * The payee the demo paywalls name. It is only an address of the right form:
 * no account behind it is needed, since nothing is ever sent to it.
 */
export const DEMO_PAYEES: Readonly<Record<string, string>> = {
  "stellar:testnet": "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
  "eip155:84532": "0x000000000000000000000000000000000000dEaD",
};

export interface DemoCase {
  readonly title: string;
  /** What to read in the result below it. */
  readonly reading: string;
  readonly mode: ServeMode;
  readonly network: string;
}

export const DEMO_CASES: readonly DemoCase[] = [
  {
    title: "1. A paywall that answers an unpaid request with a well-formed challenge",
    reading: "Every read-only check passes: this is what a PASS looks like.",
    mode: "no-settle",
    network: "stellar:testnet",
  },
  {
    title: "2. A paywall whose challenge header cannot be decoded",
    reading:
      "X402-03 fails and says why; the checks that need the decoded challenge are skipped, not failed. A FAIL names the check and what was found.",
    mode: "malformed-header",
    network: "stellar:testnet",
  },
  {
    title: "3. A paywall that still sends an x402 version 1 challenge",
    reading:
      "Wasit grades x402 version 2 only, so it says so and skips the rest: a SKIP is not a failure, and not a pass either.",
    mode: "v1-challenge",
    network: "eip155:84532",
  },
];

export interface DemoDeps {
  /** Runs the read-only x402 checks against `target`. */
  readonly check?: (target: string) => Promise<CheckResult[]>;
  /** Prints the results of one case. */
  readonly report: (results: CheckResult[]) => void;
  readonly out: (line: string) => void;
}

/** Starts one case's paywall on 127.0.0.1 and port 0, and returns its URL and how to stop it. */
async function startCase(demo: DemoCase): Promise<{ readonly url: string; readonly stop: () => Promise<void> }> {
  const server = createServeServer({ mode: demo.mode, network: demo.network, payTo: DEMO_PAYEES[demo.network]! });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/`,
    stop: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

/**
 * Runs the demo and returns its results per case. Always ends with exit code 0
 * in the CLI: the demo is not a verdict on anything.
 */
export async function runDemo(deps: DemoDeps): Promise<ReadonlyArray<{ readonly case: DemoCase; readonly results: CheckResult[] }>> {
  const check = deps.check ?? ((target: string) => runX402ReadChecks({ target }));
  const done: Array<{ readonly case: DemoCase; readonly results: CheckResult[] }> = [];
  deps.out("wasit demo: Wasit's read-only checks against paywalls that ship with it.");
  deps.out("Nothing is paid or signed, no key or project is read, and nothing leaves this machine.\n");
  for (const demo of DEMO_CASES) {
    const started = await startCase(demo);
    try {
      deps.out(demo.title);
      const results = await check(started.url);
      deps.report(results);
      deps.out(`  Reading it: ${demo.reading}\n`);
      done.push({ case: demo, results });
    } finally {
      await started.stop();
    }
  }
  deps.out("The checks that pay (X402-06 to X402-11) need a payer key and a service of yours.");
  deps.out("Next: wasit init --url <your paid route> --operated-by-me, then wasit run.");
  return done;
}
