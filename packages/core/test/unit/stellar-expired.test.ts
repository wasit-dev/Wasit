/**
 * X402-10 on Stellar: the payment is signed for EXPIRED_LIFETIME_SECONDS, so
 * the x402 client can finish building it, and is sent only once the chain is
 * past the ledger its authorization expires at (read from the signed payload).
 * Offline: the chain's latest ledger and the clock are injected.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Account, Address, Keypair, Networks, Operation, TransactionBuilder, rpc, xdr } from "@stellar/stellar-sdk";

import { CheckSetupError } from "../../src/errors.js";
import { EXPIRED_LIFETIME_SECONDS, EXPIRED_WAIT_MS, stellarChain, waitPastLedger } from "../../src/x402/chains/stellar.js";

const TOKEN = "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
const PAYER = Keypair.random().publicKey();

/** A clock that moves only when the wait sleeps, and a chain that reads `ledgers` in turn (the last one repeats). */
function world(ledgers: readonly number[]) {
  let time = 0;
  let read = 0;
  const slept: number[] = [];
  return {
    latest: async () => ledgers[Math.min(read++, ledgers.length - 1)]!,
    now: () => time,
    sleep: async (ms: number) => {
      slept.push(ms);
      time += ms;
    },
    slept,
    reads: () => read,
  };
}

describe("waitPastLedger", () => {
  it("returns at once when the chain is already past the expiry", async () => {
    const w = world([1001]);
    await waitPastLedger(1000, w.latest, w);
    assert.equal(w.reads(), 1);
    assert.deepEqual(w.slept, []);
  });

  it("keeps reading while the chain is at or before the expiry, and returns on the first ledger past it", async () => {
    const w = world([995, 999, 1000, 1001]);
    await waitPastLedger(1000, w.latest, { ...w, pollMs: 2_000 });
    assert.equal(w.reads(), 4, "a chain at the expiry ledger itself is not past it");
    assert.deepEqual(w.slept, [2_000, 2_000, 2_000]);
  });

  it("gives no verdict (CheckSetupError) when the chain does not get past the expiry in time, and says where it was", async () => {
    const w = world([1000]);
    await assert.rejects(waitPastLedger(1000, w.latest, { ...w, maxWaitMs: 10_000, pollMs: 2_000 }), (error: unknown) => {
      assert.ok(error instanceof CheckSetupError);
      assert.match((error as Error).message, /ledger 1000 after 10 s, not yet past ledger 1000/);
      assert.match((error as Error).message, /was not sent/);
      return true;
    });
  });

  it("waits at most the lifetime and a minute more by default", () => {
    assert.equal(EXPIRED_WAIT_MS, (EXPIRED_LIFETIME_SECONDS + 60) * 1000);
  });
});

describe("the Stellar adapter's expired signing (X402-10)", () => {
  function payloadExpiringAt(expiresAt: number): Record<string, unknown> {
    const entry = new xdr.SorobanAuthorizationEntry({
      credentials: xdr.SorobanCredentials.sorobanCredentialsAddressV2(
        new xdr.SorobanAddressCredentials({
          address: Address.fromString(PAYER).toScAddress(),
          nonce: xdr.Int64.fromString("5"),
          signatureExpirationLedger: expiresAt,
          signature: xdr.ScVal.scvVec([]),
        }),
      ),
      rootInvocation: new xdr.SorobanAuthorizedInvocation({
        function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
          new xdr.InvokeContractArgs({ contractAddress: Address.fromString(TOKEN).toScAddress(), functionName: "transfer", args: [] }),
        ),
        subInvocations: [],
      }),
    });
    const transaction = new TransactionBuilder(new Account(PAYER, "1"), { fee: "100", networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.invokeContractFunction({ contract: TOKEN, function: "transfer", args: [], auth: [entry] }))
      .setTimeout(30)
      .build();
    return { transaction: transaction.toEnvelope().toXDR("base64") };
  }

  it("signs for the long lifetime, holds nothing fixed, and waits on the chain instead", async () => {
    const expired = await stellarChain.expiredSigning({} as never, "https://rpc.invalid");
    assert.equal(expired.terms.maxTimeoutSeconds, EXPIRED_LIFETIME_SECONDS);
    assert.equal(expired.holdMs, 0);
    assert.equal(typeof expired.untilExpired, "function");
  });

  it("a payload that carries no address authorization gives no verdict", async () => {
    const expired = await stellarChain.expiredSigning({} as never, "https://rpc.invalid");
    await assert.rejects(expired.untilExpired!({ transaction: "not-xdr" }, "https://rpc.invalid"), CheckSetupError);
  });

  it("reads the expiry from the signed payload (a V2 credential) and the latest ledger from the run's RPC", async () => {
    const server = rpc.Server.prototype as unknown as Record<string, unknown>;
    const saved = server["getLatestLedger"];
    const asked: string[] = [];
    server["getLatestLedger"] = async function (this: rpc.Server) {
      asked.push(this.serverURL.toString());
      return { id: "0", sequence: 5001, protocolVersion: 30 };
    };
    try {
      const expired = await stellarChain.expiredSigning({} as never, "https://rpc.invalid/soroban");
      await expired.untilExpired!(payloadExpiringAt(5000), "https://rpc.invalid/soroban");
      assert.deepEqual(asked, ["https://rpc.invalid/soroban"]);
    } finally {
      server["getLatestLedger"] = saved;
    }
  });
});
