import { ElyanStakingClient, StakingVerdict } from './index';
import nacl from 'tweetnacl';
import { encodeBase64 } from 'tweetnacl-util';

describe('ElyanStakingClient.verify', () => {
  it('should verify a correct signature', async () => {
    const client = new ElyanStakingClient('http://api.example.com', 'test-key');
    
    // Generate a key pair for the gate
    const keyPair = nacl.sign.keyPair();
    const pubKeyBase64 = encodeBase64(keyPair.publicKey);
    
    const verdict: StakingVerdict = {
      passed: true,
      reasons: ['Correct implementation'],
      attestation: 'attest-123',
      pubkey: pubKeyBase64,
      signature: ''
    };
    
    // Create canonical message
    const message = JSON.stringify({
      passed: verdict.passed,
      reasons: verdict.reasons.sort(),
      attestation: verdict.attestation
    });
    
    // Sign it
    const signature = nacl.sign.detached(Buffer.from(message), keyPair.secretKey);
    verdict.signature = encodeBase64(signature);
    
    const isValid = await client.verify(verdict, pubKeyBase64);
    expect(isValid).toBe(true);
  });

  it('should reject an incorrect signature', async () => {
    const client = new ElyanStakingClient('http://api.example.com', 'test-key');
    
    const keyPair = nacl.sign.keyPair();
    const pubKeyBase64 = encodeBase64(keyPair.publicKey);
    
    const verdict: StakingVerdict = {
      passed: true,
      reasons: ['Correct implementation'],
      attestation: 'attest-123',
      pubkey: pubKeyBase64,
      signature: encodeBase64(nacl.randomBytes(64)) // Random garbage signature
    };
    
    const isValid = await client.verify(verdict, pubKeyBase64);
    expect(isValid).toBe(false);
  });

  it('should reject if data is tampered with', async () => {
    const client = new ElyanStakingClient('http://api.example.com', 'test-key');
    
    const keyPair = nacl.sign.keyPair();
    const pubKeyBase64 = encodeBase64(keyPair.publicKey);
    
    const verdict: StakingVerdict = {
      passed: true,
      reasons: ['Correct implementation'],
      attestation: 'attest-123',
      pubkey: pubKeyBase64,
      signature: ''
    };
    
    const message = JSON.stringify({
      passed: verdict.passed,
      reasons: verdict.reasons.sort(),
      attestation: verdict.attestation
    });
    
    const signature = nacl.sign.detached(Buffer.from(message), keyPair.secretKey);
    verdict.signature = encodeBase64(signature);
    
    // Tamper with the data
    verdict.passed = false;
    
    const isValid = await client.verify(verdict, pubKeyBase64);
    expect(isValid).toBe(false);
  });
});
