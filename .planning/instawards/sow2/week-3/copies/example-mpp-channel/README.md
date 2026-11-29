# MPP channel through the Action, example project (2026-11-29)

Text copies of two runs on `main` of the example project, kept in case the live runs change. The live links are authoritative.

| File | Run | Result |
| --- | --- | --- |
| `run-main-failed-sdk-16.3.1.log.txt` | [46245139073](https://github.com/dzakwannajmi/x402-example-paywall/actions/runs/46245139073) | Exit 2: MPP-11, MPP-12 and MPP-14 ended as ERROR (setup). The example's seller refused valid commitments with `XDR Read Error: unknown StellarValueType member for value 3`, raised by `@stellar/stellar-sdk` 16.3.1 reading a ledger of protocol 30. |
| `run-main-green-sdk-16.4.1.log.txt` | [46246065308](https://github.com/dzakwannajmi/x402-example-paywall/actions/runs/46246065308) | Exit 0, "3 graded": X402-01 to X402-11, MPP-01, MPP-10, MPP-11, MPP-12 and MPP-14 passed (16 passed). The only change between the two runs is the SDK, 16.3.1 to 16.4.1 ([pull request 14](https://github.com/dzakwannajmi/x402-example-paywall/pull/14)). |

Payments of the green run, read back on Horizon: X402-06 [`9fc3…9fb2`](https://stellar.expert/explorer/testnet/tx/9fc3a4b7058cb4f60a85ff2dcc7158f1bd76554553a0f99c7c24958085079fb2) (ledger 5983973), MPP-01 [`093a…6f73`](https://stellar.expert/explorer/testnet/tx/093aedc38ef1c161d6a5372c66e7f2d0e07db5f4c02f19c2d7aaa147786f6f73) (ledger 5984039). The channel contract is the example's own, deployed by the maintainer on the test network; the commitments are signed off-chain and send no transaction, so no payment is linked for MPP-11, 12 and 14.

Both logs were masked: no secret key in either.
