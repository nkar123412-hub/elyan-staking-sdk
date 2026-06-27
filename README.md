# @elyan/staking SDK

TypeScript/JavaScript client for the Elyan Staking SDK. This library allows agents to interact with the staking gate, submit proofs, and verify signed verdicts.

## Installation

```bash
npm install @elyan/staking
```

## Quick Start

```typescript
import { ElyanStakingClient } from '@elyan/staking';

async function run() {
  const client = new ElyanStakingClient(
    'https://api.elyan.labs', 
    'your-api-key', 
    'gate-pubkey-hex'
  );

  try {
    const verdict = await client.stake({
      miner_id: 'RTC123...',
      amount: 10,
      proof: 'your-proof-data'
    });
    console.log('Staking Verdict:', verdict.status);
  } catch (e) {
    console.error('Staking failed:', e.message);
  }
}

run();
```

## API Reference

### `ElyanStakingClient`

- `stake(request: StakingRequest): Promise<StakingVerdict>`: Submits a staking request and verifies the Ed25519 signed verdict from the gate.
- `submit(proof: string): Promise<{ status: string }>`: Submits a proof to the gate.
- `poll(txId: string): Promise<{ status: string, confirmed: boolean }>`: Polls the status of a transaction.
- `verify(attestationId: string): Promise<{ verified: boolean }>`: Verifies an on-chain attestation.
