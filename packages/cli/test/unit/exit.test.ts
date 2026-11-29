/**
 * `finish`, how a command ends (see src/exit.ts).
 *
 * On Windows, `process.exit()` right after a network request aborted Node 24
 * with a libuv assertion (shown 2026-11-29, Windows 11 26H2, Node 24.14.1), so
 * there the code is set and the event loop drains; elsewhere it is
 * `process.exit(code)` as before. The unit tests inject the platform; the child
 * process test runs the Windows path for real on this machine, after a request
 * to a loopback server, to show that the code is kept and that the process
 * ends when the loop is empty, well before the grace timer. That the abort is
 * gone on Windows itself is shown only by a run on Windows.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it } from "node:test";

import { WINDOWS_EXIT_GRACE_MS, finish, type FinishDeps } from "../../src/exit.js";

function recorder(platform: NodeJS.Platform) {
  const calls: string[] = [];
  let timer: { readonly callback: () => void; readonly ms: number; unrefed: boolean } | undefined;
  const deps: FinishDeps = {
    platform,
    exit: (code) => calls.push(`exit ${code}`),
    setExitCode: (code) => calls.push(`exitCode ${code}`),
    setTimer: (callback, ms) => {
      const handle = { callback, ms, unrefed: false };
      timer = handle;
      return {
        unref: () => {
          handle.unrefed = true;
        },
      };
    },
  };
  return { calls, deps, timer: () => timer };
}

describe("finish", () => {
  for (const platform of ["linux", "darwin"] as const) {
    it(`exits at once with the code on ${platform}, as before`, () => {
      const { calls, deps, timer } = recorder(platform);
      finish(2, deps);
      assert.deepEqual(calls, ["exit 2"]);
      assert.equal(timer(), undefined);
    });
  }

  it("on Windows sets the exit code and does not exit at once", () => {
    const { calls, deps } = recorder("win32");
    finish(1, deps);
    assert.deepEqual(calls, ["exitCode 1"]);
  });

  it("on Windows arms a grace timer that does not keep the process alive, and exits with the same code when it fires", () => {
    const { calls, deps, timer } = recorder("win32");
    finish(3, deps);
    const armed = timer();
    assert.ok(armed);
    assert.equal(armed.ms, WINDOWS_EXIT_GRACE_MS);
    assert.equal(armed.unrefed, true);
    armed.callback();
    assert.deepEqual(calls, ["exitCode 3", "exit 3"]);
  });

  it("the Windows path, run for real after a request: the process ends with the code once the loop is empty, before the grace timer", () => {
    const exitModule = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src/exit.ts")).href;
    const script = `
      import http from "node:http";
      import { finish } from ${JSON.stringify(exitModule)};
      const server = http.createServer((_req, res) => res.end("ok"));
      server.listen(0, "127.0.0.1", async () => {
        const { port } = server.address();
        const body = await (await fetch("http://127.0.0.1:" + port + "/")).text();
        if (body !== "ok") throw new Error("unexpected body " + body);
        server.close();
        finish(3, {
          platform: "win32",
          exit: (code) => process.exit(code),
          setExitCode: (code) => { process.exitCode = code; },
          setTimer: (callback, ms) => setTimeout(callback, ms),
        });
      });
    `;
    const started = Date.now();
    const child = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], {
      encoding: "utf8",
      timeout: WINDOWS_EXIT_GRACE_MS * 2,
    });
    const took = Date.now() - started;
    assert.equal(child.error, undefined, String(child.error));
    assert.equal(child.status, 3, child.stderr);
    assert.ok(took < WINDOWS_EXIT_GRACE_MS - 1_000, `took ${took} ms: the grace timer ended it, not an empty loop`);
  });
});
