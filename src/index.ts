import axios from 'axios';
import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';

export interface StakingRequest {
  skill: string;
  bond_rtc: number;
  wallet_address: string;
  nonce: number;
}

export interface StakingVerdict {
  passed: boolean;
  reasons: string[];
  attestation: string; // Signed verdict hash
  signature: string;
  pubkey: string;
}

export class ElyanStakingClient {
  private apiBase: string;
  private apiKey: string;

  constructor(apiBase: string, apiKey: string) {
    this.apiBase = apiBase;
    this.apiKey = apiKey;
  }

  async stake(request: StakingRequest): Promise<StakingVerdict> {
    const response = await axios.post(`${this.apiBase}/stake`, request, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
    return response.data;
  }

  async submit(request: StakingRequest, proof: string): Promise<{ success: boolean; tx_hash: string }> {
    const response = await axios.post(`${this.apiBase}/submit`, { ...request, proof }, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
    return response.data;
  }

  async poll(tx_hash: string): Promise<{ status: string; verdict: StakingVerdict | null }> {
    const response = await axios.get(`${this.apiBase}/poll/${tx_hash}`, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
    return response.data;
  }

  async verify(verdict: StakingVerdict, gatePubKey: string): Promise<boolean> {
    // Canonical JSON representation for signature verification
    const message = JSON.stringify({
      passed: verdict.passed,
      reasons: verdict.reasons.sort(),
      attestation: verdict.attestation
    });

    const messageUint8 = Buffer.from(message);
    const signatureUint8 = decodeBase64(verdict.signature);
    const pubkeyUint8 = decodeBase64(gatePubKey);

    return nacl.sign.detached.verify(messageUint8, signatureUint8, pubkeyUint8);
  }
}
