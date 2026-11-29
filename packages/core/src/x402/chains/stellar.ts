/**
 * The `exact` scheme on Stellar: Soroban authorization entries signed by the
 * payer, settlement read from the token contract's `transfer` event on
 * Stellar RPC (settlement.ts). This is the chain Wasit was built on, and the
 * only one with MPP as well.
 */

import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme as ExactStellarClientScheme } from "@x402/stellar/exact/client";
import {
  Account,
  Address,
  Asset,
  Contract,
  Keypair,
  StrKey,
  TransactionBuilder,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

import { CheckSetupError } from "../../errors.js";
import { PaymentGuardRefusedError } from "../../guard/budget.js";
import { isLiveOptIn } from "../../guard/optin.js";
import {
  checkStellarPreimage,
  readStellarPreimage,
  type SigningGate,
  type StellarPreimageForm,
} from "../../guard/signed-terms.js";
import { networkPassphrase, resolveRpcUrl } from "../../mpp/network.js";
import { readTransferData, verifySettlement } from "../../settlement.js";
import type {
  AuthorizationWatch,
  PaymentChain,
  RecordedTransfer,
  SignedAuthorization,
  SignedTermsBinding,
} from "./types.js";

/** A Stellar transaction hash: 64 hex characters. */
const TRANSACTION_HASH = /^[0-9a-f]{64}$/i;

/**
 * The address credentials of an authorization entry, in the two forms Wasit
 * signs (CAP-71-02): the legacy `SOROBAN_CREDENTIALS_ADDRESS` and
 * `SOROBAN_CREDENTIALS_ADDRESS_V2`, which carries the same fields and differs
 * only in the payload it is signed over. Undefined for any other form (the
 * source account, and the delegated `..._WITH_DELEGATES`, which is not read).
 */
function addressCredentials(
  credentials: xdr.SorobanCredentials,
): { readonly form: StellarPreimageForm; readonly value: xdr.SorobanAddressCredentials } | undefined {
  switch (credentials.switch().name) {
    case "sorobanCredentialsAddress":
      return { form: "address", value: credentials.address() };
    case "sorobanCredentialsAddressV2":
      return { form: "address-v2", value: credentials.addressV2() };
    default:
      return undefined;
  }
}

/**
 * Corrupts the client's authorization signature, and nothing else.
 *
 * In the `exact` scheme on Stellar the client signs a Soroban authorization
 * entry, not the envelope: the facilitator signs the envelope later. So the
 * signature that proves the payer consented is the address credential's
 * `signature` (legacy or V2), a `Vec<{ public_key, signature }>`. Flipping one byte of it
 * leaves a transaction that still decodes, carries the same amount, payer and
 * recipient, and fails only signature verification. A target can refuse it
 * only by verifying the signature.
 *
 * Throws {@link CheckSetupError} if the payload carries no such signature, so
 * the check reports no verdict rather than one it did not establish.
 */
export function corruptAuthSignature(transaction: string): string {
  const envelope = xdr.TransactionEnvelope.fromXDR(transaction, "base64");
  const operations =
    envelope.switch().name === "envelopeTypeTx" ? envelope.v1().tx().operations() : [];

  let corrupted = false;
  for (const operation of operations) {
    if (operation.body().switch().name !== "invokeHostFunction") continue;
    for (const entry of operation.body().invokeHostFunctionOp().auth()) {
      const credentials = addressCredentials(entry.credentials());
      if (credentials === undefined) continue;
      const signature = credentials.value.signature();
      if (signature.switch().name !== "scvVec") continue;
      for (const item of signature.vec() ?? []) {
        if (item.switch().name !== "scvMap") continue;
        for (const field of item.map() ?? []) {
          if (field.key().switch().name !== "scvSymbol") continue;
          if (field.key().sym().toString() !== "signature") continue;
          const bytes = Buffer.from(field.val().bytes());
          bytes[0] = bytes[0]! ^ 0xff;
          field.val(xdr.ScVal.scvBytes(bytes));
          corrupted = true;
        }
      }
    }
  }

  if (!corrupted) {
    throw new CheckSetupError(
      "The payment payload carries no authorization-entry signature to " +
        "corrupt, so a corrupted signature cannot be tested.",
    );
  }
  return envelope.toXDR("base64");
}

/**
 * A format-valid all-zero account, as the simulation source: a read-only
 * simulation never touches it, so it need not exist (channel-commitment.ts
 * uses the same).
 */
const SIMULATION_SOURCE = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

/** A read-only contract call, simulated; undefined unless it succeeds with a value. */
async function simulateTokenRead(
  server: rpc.Server,
  passphrase: string,
  contractId: string,
  method: string,
  args: xdr.ScVal[],
): Promise<unknown> {
  const transaction = new TransactionBuilder(new Account(SIMULATION_SOURCE, "0"), {
    fee: "100",
    networkPassphrase: passphrase,
  })
    .addOperation(new Contract(contractId).call(method, ...args))
    .setTimeout(30)
    .build();
  const simulation = await server.simulateTransaction(transaction);
  if (
    !rpc.Api.isSimulationSuccess(simulation) ||
    rpc.Api.isSimulationRestore(simulation) ||
    simulation.result === undefined
  ) {
    return undefined;
  }
  return scValToNative(simulation.result.retval);
}

/**
 * The classic asset a Stellar Asset Contract wraps, from the `name` it
 * reports ("CODE:ISSUER", CAP-46-06), only when that asset's contract id is
 * `contractId`: any contract can return such a name, but only the SAC has
 * the id derived from the asset.
 */
export function sacAssetFromName(name: unknown, contractId: string, passphrase: string): Asset | undefined {
  if (typeof name !== "string") return undefined;
  const match = /^([A-Za-z0-9]{1,12}):(G[A-Z2-7]{55})$/.exec(name);
  if (match === null || !StrKey.isValidEd25519PublicKey(match[2]!)) return undefined;
  const asset = new Asset(match[1]!, match[2]!);
  return asset.contractId(passphrase) === contractId ? asset : undefined;
}

/**
 * The payer's balance of a SEP-41 token, read by simulating its `balance`.
 *
 * A Stellar Asset Contract reports a payer without a trustline as an error,
 * not as zero, and an unfunded payer is the usual case. So when `balance`
 * gives no value and the token is a SAC, the trustline is looked up: none
 * means the payer holds nothing. The asset's issuer needs no trustline, so it
 * is left unread. Anything else gives undefined.
 */
async function stellarTokenBalance(
  network: string,
  rpcUrl: string,
  payer: string,
  asset: string,
): Promise<bigint | undefined> {
  if (!StrKey.isValidContract(asset) || !StrKey.isValidEd25519PublicKey(payer)) return undefined;
  const passphrase = networkPassphrase(network);
  const server = new rpc.Server(rpcUrl);
  const balance = await simulateTokenRead(server, passphrase, asset, "balance", [
    new Address(payer).toScVal(),
  ]);
  if (typeof balance === "bigint") return balance;

  const classic = sacAssetFromName(
    await simulateTokenRead(server, passphrase, asset, "name", []),
    asset,
    passphrase,
  );
  if (classic === undefined || classic.getIssuer() === payer) return undefined;
  const { entries } = await server.getLedgerEntries(
    xdr.LedgerKey.trustline(
      new xdr.LedgerKeyTrustLine({
        accountId: Keypair.fromPublicKey(payer).xdrAccountId(),
        asset: classic.toTrustLineXDRObject(),
      }),
    ),
  );
  return entries.length === 0 ? 0n : undefined;
}


/**
 * X402-11 reads (D-032, spec B16.4): the authorization a payment carries, as
 * the payer signed it. An address credential is read, legacy or V2: CAP-71-02
 * gives V2 the same semantics as the legacy credential, with only the signed
 * payload different, and the host stores and consumes the nonce of both the
 * same way, as a TEMPORARY entry keyed by the credential's address and
 * `LedgerKeyNonce { nonce }` (rs-soroban-env v27.0.1,
 * `soroban-env-host/src/auth.rs`, `from_authorization_entry` and
 * `consume_nonce`; read 2026-11-29), which is `nonceKey` below. A PASS of
 * X402-11 also needs the second readings (no transfer to payTo, the payer's
 * balance not fallen by it), so a nonce read the wrong way cannot pass on its
 * own. A delegated credential is not read, and gives no reading rather than a
 * guess.
 */
export function decodeStellarAuthorization(payload: Record<string, unknown>): SignedAuthorization {
  const transaction = payload["transaction"];
  if (typeof transaction !== "string") {
    throw new CheckSetupError("The payment payload carries no transaction to read its authorization from.");
  }
  let envelope: xdr.TransactionEnvelope;
  try {
    envelope = xdr.TransactionEnvelope.fromXDR(transaction, "base64");
  } catch {
    throw new CheckSetupError("The payment payload's transaction does not decode, so its authorization cannot be read.");
  }
  const operations = envelope.switch().name === "envelopeTypeTx" ? envelope.v1().tx().operations() : [];
  const found: SignedAuthorization[] = [];
  let otherForms = 0;
  for (const operation of operations) {
    if (operation.body().switch().name !== "invokeHostFunction") continue;
    for (const entry of operation.body().invokeHostFunctionOp().auth()) {
      const credentials = entry.credentials();
      if (credentials.switch().name === "sorobanCredentialsSourceAccount") continue;
      const read = addressCredentials(credentials);
      if (read === undefined) {
        otherForms += 1;
        continue;
      }
      const address = read.value;
      found.push({
        payer: Address.fromScAddress(address.address()).toString(),
        nonce: address.nonce().toString(),
        expiresAt: address.signatureExpirationLedger(),
      });
    }
  }
  if (otherForms > 0) {
    throw new CheckSetupError(
      "The payment's authorization uses a credential form this check does not read (it reads address credentials, legacy and V2), " +
        "so whether it was used cannot be read.",
    );
  }
  if (found.length !== 1) {
    throw new CheckSetupError(`The payment carries ${found.length} address authorizations; this check reads exactly one.`);
  }
  return found[0]!;
}

/** The ledger entry the host writes when it consumes the nonce: TEMPORARY contract data of the signer. */
function nonceKey(authorization: SignedAuthorization): xdr.LedgerKey {
  return xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(authorization.payer).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyNonce(new xdr.ScNonceKey({ nonce: xdr.Int64.fromString(authorization.nonce) })),
      durability: xdr.ContractDataDurability.temporary(),
    }),
  );
}

function rpcServer(rpcUrl: string): rpc.Server {
  return new rpc.Server(rpcUrl, { allowHttp: rpcUrl.startsWith("http://") });
}

/**
 * X402-10's lifetime on Stellar, in seconds. The x402 client reads the latest
 * ledger, signs for `maxTimeoutSeconds` past it, and simulates the payment
 * again after signing. With a one-second lifetime (one ledger), a ledger that
 * closed while the client built the payment ended that second simulation with
 * `HostError: Error(Auth, InvalidInput)`, and X402-10 had no verdict: 3 of 5
 * runs with @x402/stellar 2.32.0 on testnet (2026-11-29); the failing runs
 * stopped 9 to 17 s in. 30 s is about five ledgers. The signature stays valid
 * that long, as any payment's does (the RPC that simulates it sees it): it is
 * counted in the run's cap like every signature, for the advertised amount to
 * the checked payee, and Wasit holds it unsent until the chain is past it.
 */
export const EXPIRED_LIFETIME_SECONDS = 30;

/** How long X402-10 waits for the chain to pass the payment's expiry: the lifetime and a minute more. */
export const EXPIRED_WAIT_MS = (EXPIRED_LIFETIME_SECONDS + 60) * 1000;

/**
 * Resolves once `latest()` reads a ledger past `expiresAt`, where an
 * authorization that expires at `expiresAt` can no longer be used. Throws a
 * CheckSetupError (no verdict) if the chain is not there by `maxWaitMs`: the
 * payment is then not sent, since it might still be valid.
 */
export async function waitPastLedger(
  expiresAt: number,
  latest: () => Promise<number>,
  options: {
    readonly maxWaitMs?: number;
    readonly pollMs?: number;
    readonly now?: () => number;
    readonly sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<void> {
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  const maxWaitMs = options.maxWaitMs ?? EXPIRED_WAIT_MS;
  const started = now();
  for (;;) {
    const ledger = await latest();
    if (ledger > expiresAt) return;
    if (now() - started >= maxWaitMs) {
      throw new CheckSetupError(
        `The chain was at ledger ${ledger} after ${Math.round(maxWaitMs / 1000)} s, not yet past ledger ${expiresAt}, ` +
          `where the payment's authorization expires, so it was not sent: it might still have been valid.`,
      );
    }
    await sleep(options.pollMs ?? 2_000);
  }
}

/** The most events read for one X402-11 window: far more than one run makes. */
const EVENTS_PAGE = 100;
const EVENTS_MAX_PAGES = 20;

const stellarAuthorizations: AuthorizationWatch = {
  unit: "ledger",
  unitMs: 5_000,
  // The x402 Stellar client's own default (DEFAULT_ESTIMATED_LEDGER_SECONDS in
  // @x402/stellar 2.28.0, and still in 2.32.0); it estimates from recent ledgers when it can.
  unitSeconds: 5,
  decode: decodeStellarAuthorization,
  async read(_network, rpcUrl, authorizations) {
    const keys = authorizations.map(nonceKey);
    const response = await rpcServer(rpcUrl).getLedgerEntries(...keys);
    const byKey = new Map(response.entries.map((entry) => [entry.key.toXDR("base64"), entry]));
    return {
      latest: response.latestLedger,
      used: keys.map((key) => {
        const entry = byKey.get(key.toXDR("base64"));
        return entry === undefined ? undefined : (entry.lastModifiedLedgerSeq ?? response.latestLedger);
      }),
    };
  },
  async transfers(_network, rpcUrl, query) {
    const server = rpcServer(rpcUrl);
    const name = xdr.ScVal.scvSymbol("transfer").toXDR("base64");
    const from = new Address(query.from).toScVal().toXDR("base64");
    const to = new Address(query.to).toScVal().toXDR("base64");
    // A Stellar Asset Contract adds the asset as a fourth topic (CAP-67); a SEP-41 token may not.
    const filters: rpc.Api.EventFilter[] = [
      { type: "contract", contractIds: [query.asset], topics: [[name, from, to, "*"], [name, from, to]] },
    ];
    const transfers: RecordedTransfer[] = [];
    let response = await server.getEvents({ startLedger: query.fromLedger, filters, limit: EVENTS_PAGE });
    for (let page = 1; ; page += 1) {
      for (const event of response.events) {
        // Only an event the RPC marks as from a failed call is left out. The testnet RPC no
        // longer sends the field at all (observed 2026-11-16, run of slice 4's live check):
        // reading its absence as "failed" dropped every transfer.
        if (event.inSuccessfulContractCall === false) continue;
        const [topic, sender, receiver] = event.topic;
        if (topic?.switch().name !== "scvSymbol" || topic.sym().toString() !== "transfer") continue;
        if (sender === undefined || receiver === undefined) continue;
        if (Address.fromScVal(sender).toString() !== query.from || Address.fromScVal(receiver).toString() !== query.to) continue;
        const data = readTransferData(event.value);
        if (data === undefined) continue;
        transfers.push({ amount: data.amount, reference: event.txHash, ledger: event.ledger });
      }
      if (response.events.length < EVENTS_PAGE) break;
      // Never a partial answer read as complete.
      if (page >= EVENTS_MAX_PAGES) throw new Error("more transfer events than can be read in full");
      response = await server.getEvents({ cursor: response.cursor, filters, limit: EVENTS_PAGE });
    }
    return { latest: response.latestLedger, transfers };
  },
};

/**
 * The payer's signer, gated (spec B17.2): each authorization the x402 client
 * asks it to sign is checked against the terms `gate` was armed with, and the
 * key signs only when it authorizes exactly that transfer, once. There is no
 * `signTransaction`: the scheme has the facilitator pay the fees, so the
 * client never signs the envelope.
 */
function gatedSigner(payerKey: string, network: string, gate: SigningGate) {
  const base = createEd25519Signer(payerKey, network as `${string}:${string}`);
  const signAuthEntry: typeof base.signAuthEntry = async (preimage, opts) => {
    const terms = gate.take();
    if (opts?.address !== undefined && opts.address !== base.address) {
      throw new PaymentGuardRefusedError("signed-terms", "The x402 client asked for a signature for another address than the payer's.");
    }
    if (terms.payer !== base.address) {
      throw new PaymentGuardRefusedError("signed-terms", "The payment's terms name another payer than the key Wasit holds.");
    }
    checkStellarPreimage(preimage, terms);
    const result = await base.signAuthEntry(preimage, opts);
    gate.record({ preimage, signature: Buffer.from(result.signedAuthEntry, "base64") });
    return result;
  };
  return { address: base.address, signAuthEntry };
}

/** The `signature` bytes of an address credential signed by one ed25519 key, if it is that shape. */
function credentialSignature(signature: xdr.ScVal): { readonly publicKey: Buffer; readonly signature: Buffer } | undefined {
  if (signature.switch().name !== "scvVec") return undefined;
  const items = signature.vec() ?? [];
  if (items.length !== 1 || items[0]!.switch().name !== "scvMap") return undefined;
  let publicKey: Buffer | undefined;
  let bytes: Buffer | undefined;
  for (const field of items[0]!.map() ?? []) {
    if (field.key().switch().name !== "scvSymbol" || field.val().switch().name !== "scvBytes") return undefined;
    const key = field.key().sym().toString();
    if (key === "public_key") publicKey = Buffer.from(field.val().bytes());
    else if (key === "signature") bytes = Buffer.from(field.val().bytes());
    else return undefined;
  }
  return publicKey === undefined || bytes === undefined ? undefined : { publicKey, signature: bytes };
}

function notSent(message: string): PaymentGuardRefusedError {
  return new PaymentGuardRefusedError("signed-terms", message, { signed: true });
}

const stellarSignedTerms: SignedTermsBinding = {
  // The x402 Stellar client's fallback ledger close time (DEFAULT_ESTIMATED_LEDGER_SECONDS in
  // @x402/stellar 2.28.0, and still in 2.32.0), and the shortest it assumes: a faster close only tightens the bound.
  unitSeconds: 5,
  async latestUnit(_network, rpcUrl) {
    return (await rpcServer(rpcUrl).getLatestLedger()).sequence;
  },
  bind(payload, gate) {
    const signed = gate.signed;
    if (signed === undefined) {
      throw new PaymentGuardRefusedError("signed-terms", "The x402 client built a payment without the signature Wasit checked.");
    }
    const checked = readStellarPreimage(signed.preimage);
    if (checked === undefined) {
      throw notSent("The signature Wasit recorded covers a preimage it cannot read back.");
    }
    const transaction = payload["transaction"];
    let envelope: xdr.TransactionEnvelope;
    try {
      if (typeof transaction !== "string") throw new Error("no transaction");
      envelope = xdr.TransactionEnvelope.fromXDR(transaction, "base64");
    } catch {
      throw notSent("The payment the x402 client built carries no transaction that decodes.");
    }
    const payer = gate.terms?.payer;
    const operations = envelope.switch().name === "envelopeTypeTx" ? envelope.v1().tx().operations() : [];
    const ours: Array<{ readonly entry: xdr.SorobanAuthorizationEntry; readonly form: StellarPreimageForm; readonly value: xdr.SorobanAddressCredentials }> = [];
    for (const operation of operations) {
      if (operation.body().switch().name !== "invokeHostFunction") continue;
      for (const entry of operation.body().invokeHostFunctionOp().auth()) {
        if (entry.credentials().switch().name === "sorobanCredentialsSourceAccount") continue;
        const read = addressCredentials(entry.credentials());
        if (read === undefined) {
          throw notSent("The payment the x402 client built carries an authorization in a form Wasit did not sign.");
        }
        if (Address.fromScAddress(read.value.address()).toString() === payer) ours.push({ entry, ...read });
      }
    }
    if (ours.length !== 1) {
      throw notSent(`The payment the x402 client built carries ${ours.length} authorizations for the payer; Wasit signed one.`);
    }
    const { entry, form, value: credentials } = ours[0]!;
    // The credential must be the one the signed payload belongs to: a V2 payload
    // under a legacy credential (or the reverse) is a signature the network
    // would check against another payload than the one Wasit signed.
    if (form !== checked.form) {
      throw notSent("The payment the x402 client built carries an authorization in a form Wasit did not sign.");
    }
    if (entry.rootInvocation().toXDR("base64") !== checked.invocation.toXDR("base64")) {
      throw notSent("The payment the x402 client built names another invocation than the one Wasit checked and signed.");
    }
    if (credentials.signatureExpirationLedger() !== checked.signatureExpirationLedger) {
      throw notSent("The payment the x402 client built carries another expiration ledger than the one signed.");
    }
    if (credentials.nonce().toString() !== checked.nonce) {
      throw notSent("The payment the x402 client built carries another nonce than the one signed.");
    }
    const sent = credentialSignature(credentials.signature());
    if (
      sent === undefined ||
      payer === undefined ||
      !sent.publicKey.equals(Keypair.fromPublicKey(payer).rawPublicKey()) ||
      !sent.signature.equals(signed.signature)
    ) {
      throw notSent("The payment the x402 client built carries another signature than the one Wasit made.");
    }
  },
};

export const stellarChain: PaymentChain = {
  name: "Stellar",
  networks: ["stellar:testnet", "stellar:pubnet"],
  payerKeyEnv: "STELLAR_PRIVATE_KEY",
  referenceKind: "a settled Stellar transaction hash",
  resolveRpcUrl: (network, override) => resolveRpcUrl(network, override),
  // The x402 Stellar client builds its RPC client without `allowHttp`.
  httpsRpcOnly: true,
  registerPayer(client, network, payerKey, rpcUrl, gate, mainnet) {
    // The payment is built and simulated through the run's RPC: the one whose
    // network was checked (D-023), the anchor is read from, and the settlement
    // is read from. On stellar:pubnet only with a live mainnet opt-in whose RPC
    // this is (spec B5 point 4): without one the SDK gets no RPC, and refuses
    // pubnet itself (B-A01).
    const rpcConfig =
      network === "stellar:testnet" || (network === "stellar:pubnet" && isLiveOptIn(mainnet, network) && mainnet.rpcUrl === rpcUrl)
        ? { url: rpcUrl }
        : undefined;
    client.register("stellar:*", new ExactStellarClientScheme(gatedSigner(payerKey, network, gate), rpcConfig));
  },
  signedTerms: stellarSignedTerms,
  // See EXPIRED_LIFETIME_SECONDS: signed to live long enough for the client to finish building it, then
  // sent once the chain is past the ledger it expires at, read from the payload.
  expiredSigning: async () => ({
    terms: { maxTimeoutSeconds: EXPIRED_LIFETIME_SECONDS },
    holdMs: 0,
    untilExpired: async (payload, rpcUrl) =>
      waitPastLedger(decodeStellarAuthorization(payload).expiresAt, async () => (await rpcServer(rpcUrl).getLatestLedger()).sequence),
  }),
  payerAddress: (payerKey) => Keypair.fromSecret(payerKey).publicKey(),
  payerBalance: stellarTokenBalance,
  async assetDecimals(network, rpcUrl, asset) {
    if (!StrKey.isValidContract(asset)) return undefined;
    const decimals = await simulateTokenRead(rpcServer(rpcUrl), networkPassphrase(network), asset, "decimals", []);
    return typeof decimals === "number" ? decimals : undefined;
  },
  generatePayerKey: () => Keypair.random().secret(),
  isSettlementReference: (reference) => TRANSACTION_HASH.test(reference),
  verifySettlement: (_network, rpcUrl, reference, expected) => verifySettlement(rpcUrl, reference, expected),
  corruptPayload: (payload) => ({
    ...payload,
    transaction: corruptAuthSignature(payload["transaction"] as string),
  }),
  authorizations: stellarAuthorizations,
};
