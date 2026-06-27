# @elyan/staking SDK

A professional TypeScript client for the Elyan Staking SDK, enabling AI agents to stake for self-improvement.

## Installation

```bash
npm install @elyan/staking
```

## Quickstart

```typescript
import { ElyanStakingClient, StakingRequest } from '@elyan/staking';

const client = new ElyanStakingClient('https://api.rustchain.org', 'your-api-key');

const request: StakingRequest = {
  skill: 'quantum-coding',
  bond_rtc: 10,
  wallet_address: 'RTC...',
  nonce: Date.now()
};

// 1. Initiate stake
const verdict = await client.stake(request);
console.log('Verdict passed:', verdict.passed);

// 2. Verify the verdict signature
const isValid = await client.verify(verdict, 'GATE_PUBKEY_BASE64');
if (isValid) {
  console.log('Signature verified! Proceeding to submission...');
}
```

## API Reference

### `stake(request: StakingRequest)`
Initiates a staking request. Returns a `StakingVerdict` containing the decision and a signed attestation.

### `submit(request: StakingRequest, proof: string)`
Submits a proof of improvement to claim the reward.

### `poll(tx_hash: string)`
Polls the blockchain for the status of a submission.

### `verify(verdict: StakingVerdict, gatePubKey: string)`
Verifies the Ed25519 signature of a verdict to prevent MITM attacks.

## Security
This SDK implements canonical JSON serialization to ensure that signature verification is consistent across different platforms.
