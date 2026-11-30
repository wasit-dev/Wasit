/**
 * `wasit demo`: the read-only checks against the paywalls that ship with it.
 *
 * In-process, on 127.0.0.1 only: no key, no payment, no network beyond this
 * machine. The built binary is run too (`npm run build` first) in an empty
 * directory that holds a `.env` with a made-up value, to show that the demo
 * reads no `.env` and exits 0 whatever the checks find.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { runX402ReadChecks, type CheckResult } from "@wasit-dev/core";

import { DEMO_CASES, DEMO_PAYEES, runDemo } from "../../src/demo.js";
import { SERVE_NETWORKS, validateServeOptions } from "../../src/serve.js";

const CLI = fileURLToPath(new URL("../../dist/index.js", import.meta.url));

function status(result: CheckResult): string {
  if (result.error !== undefined) return "ERROR";
  if (result.skipped === true) return "SKIP";
  return result.pass ? "PASS" : "FAIL";
}

describe("the demo's cases", () => {
  it("are valid options for the paywall they start, on a network it knows", () => {
    for (const demo of DEMO_CASES) {
      assert.ok(SERVE_NETWORKS[demo.network], demo.network);
      assert.equal(validateServeOptions({ mode: demo.mode, network: demo.network, payTo: DEMO_PAYEES[demo.network]! }), undefined, demo.title);
    }
  });
});

describe("runDemo", () => {
  it("shows a PASS, a FAIL that names its check, and an x402 version 1 SKIP, with nothing paid", async () => {
    const lines: string[] = [];
    const reported: CheckResult[][] = [];
    const done = await runDemo({
      out: (line) => lines.push(line),
      report: (results) => reported.push(results),
    });
    assert.equal(done.length, DEMO_CASES.length);
    const statuses = done.map((entry) => entry.results.map(status).join(" "));
    assert.deepEqual(statuses, [
      "PASS PASS PASS PASS PASS",
      "PASS PASS FAIL SKIP SKIP",
      "PASS SKIP SKIP SKIP SKIP",
    ]);
    assert.equal(done[1]!.results[2]!.id, "X402-03");
    assert.equal(reported.length, 3, "each case is reported once");
    // Only the read-only checks ran: none of the payment checks is among them.
    for (const entry of done) for (const result of entry.results) assert.match(result.id, /^X402-0[1-5]$/);
    const text = lines.join("\n");
    assert.match(text, /Nothing is paid or signed/);
    for (const demo of DEMO_CASES) assert.ok(text.includes(demo.title), demo.title);
  });

  it("stops every paywall it started, also when a check throws", async () => {
    const urls: string[] = [];
    await assert.rejects(
      runDemo({
        out: () => undefined,
        report: () => undefined,
        check: async (target) => {
          urls.push(target);
          if (urls.length === 2) throw new Error("boom");
          return runX402ReadChecks({ target });
        },
      }),
      /boom/,
    );
    assert.equal(urls.length, 2);
    for (const url of urls) {
      await assert.rejects(fetch(url, { signal: AbortSignal.timeout(2000) }), () => true, `${url} is still listening`);
    }
  });
});

describe("wasit demo, the built binary", () => {
  const ANSI = /\u001b\[/;

  async function demoIn(dir: string, env: Record<string, string>) {
    return spawnSync(process.execPath, [CLI, "demo"], {
      cwd: dir,
      env: { PATH: process.env["PATH"] ?? "", HOME: dir, ...env },
      encoding: "utf8",
      timeout: 60_000,
    });
  }

  it("exits 0 and prints the three cases and a FAIL that names its check", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "wasit-demo-"));
    try {
      const child = await demoIn(dir, {});
      assert.equal(child.status, 0, child.stderr);
      const text = `${child.stdout}\n${child.stderr}`;
      for (const demo of DEMO_CASES) assert.ok(text.includes(demo.title), demo.title);
      assert.match(text, /FAIL\s+X402-03/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("reads no .env: FORCE_COLOR=1 in a .env does not colour it, FORCE_COLOR=1 in the environment does", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "wasit-demo-"));
    try {
      await writeFile(path.join(dir, ".env"), "FORCE_COLOR=1\n");
      const fromFile = await demoIn(dir, {});
      assert.equal(fromFile.status, 0, fromFile.stderr);
      assert.doesNotMatch(fromFile.stdout, ANSI, "the .env was read: the output is coloured");
      // The control: the same switch, set where the process can see it, does colour the output.
      const fromEnvironment = await demoIn(dir, { FORCE_COLOR: "1" });
      assert.equal(fromEnvironment.status, 0, fromEnvironment.stderr);
      assert.match(fromEnvironment.stdout, ANSI, "FORCE_COLOR=1 did not colour the output, so the check above shows nothing");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
