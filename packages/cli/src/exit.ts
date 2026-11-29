/**
 * How a command ends once its work is done and its output is written.
 *
 * On Linux and macOS: `process.exit(code)`, as always.
 *
 * On Windows, `process.exit()` called right after a network request can abort
 * Node with a libuv assertion (`!(handle->flags & UV_HANDLE_CLOSING)`,
 * `src\win\async.c`, line 76): the results are printed, then the process dies
 * with exit code 0xC0000409 (-1073740791) instead of the one the command chose,
 * which a script or CI step reads as a crash. Shown on Windows 11 26H2 with
 * Node 24.14.1 (2026-11-29) with plain Node, no Wasit: `fetch` to an RPC, then
 * `process.exit(2)` at once, aborted; the same with `process.exitCode = 2` and
 * no exit call, or with the exit 2 s later, ended with 2. Every Wasit command
 * that reads a chain, a faucet or an RPC ended that way.
 *
 * So on Windows the code is set and the event loop is let drain: pending work
 * (a DNS lookup, a socket closing) finishes first, and Node then exits with the
 * code. A timer that does not keep the process alive ends, after the grace
 * period, a process that something else holds open (and there the abort can
 * still happen).
 *
 * Not covered: the exits before any network work (bad arguments, a missing
 * key), which keep `process.exit`; and the exits on a signal (Ctrl+C during a
 * run, in service.ts, and in `wasit serve`), which stop at once on purpose, so
 * on Windows a Ctrl+C while a request is in flight may still abort.
 */

/** How long a Windows process may stay open after its command finished. */
export const WINDOWS_EXIT_GRACE_MS = 10_000;

export interface FinishDeps {
  readonly platform: NodeJS.Platform;
  readonly exit: (code: number) => void;
  readonly setExitCode: (code: number) => void;
  readonly setTimer: (callback: () => void, ms: number) => { unref(): unknown };
}

const PROCESS: FinishDeps = {
  get platform() {
    return process.platform;
  },
  exit: (code) => process.exit(code),
  setExitCode: (code) => {
    process.exitCode = code;
  },
  setTimer: (callback, ms) => setTimeout(callback, ms),
};

/**
 * Ends the command with `code`. On Windows it returns at once and the process
 * ends when the event loop is empty, so the caller must return right after it
 * and run nothing else.
 */
export function finish(code: number, deps: FinishDeps = PROCESS): void {
  if (deps.platform !== "win32") {
    deps.exit(code);
    return;
  }
  deps.setExitCode(code);
  deps.setTimer(() => deps.exit(code), WINDOWS_EXIT_GRACE_MS).unref();
}
