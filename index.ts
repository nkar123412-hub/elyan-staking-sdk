/**
 * @module ElyanStakingSDK
 * @description TypeScript SDK for the Elyan Staking system.
 */

import * as ed25519 from '@noble/ed25519';
import axios from 'axios';

export interface StakingRequest {
    wallet: string;
    amount: number;
    timestamp: number;
}

export interface StakingResponse {
    txId: string;
    status: 'pending' | 'success' | 'failed';
}

export interface Proof {
    txId: string;
    signature: string;
    data: string;
}

export interface Verdict {
    txId: string;
    approved: boolean;
    signature: string; 
    pubKey: string;
}

export class ElyanStakingSDK {
    private gateUrl: string;
    private apiKey: ***    constructor(gateUrl: string, apiKey: *** {
        this.gateUrl = gateUrl;
        this.apiKey = apiKey;
    }

    async stake(wallet: string, amount: number): Promise<StakingResponse> {
        const payload = { wallet, amount, timestamp: Date.now() };
        try {
            const response = await axios.post(`${this.gateUrl}/stake`, payload, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        } catch (error: any) {
            throw new Error(`Staking request failed: ${error.message}`);
        }
    }

    async submit(proof: Proof): Promise<StakingResponse> {
        try {
            const response = await axios.post(`${this.gateUrl}/submit`, proof, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        } catch (error: any) {
            throw new Error(`Proof submission failed: ${error.message}`);
        }
    }

    async poll(txId: string): Promise<StakingResponse> {
        try {
            const response = await axios.get(`${this.gateUrl}/poll/${txId}`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        } catch (error: any) {
            throw new Error(`Polling failed: ${error.message}`);
        }
    }

    async verify(verdict: Verdict, expectedPubKey: string): Promise<boolean> {
        try {
            const { signature, pubKey, ...rest } = verdict;
            
            // Попытка 100: используем Buffer напрямую для всех операций
            const message = JSON.stringify(rest);
            const msgBytes = Buffer.from(message, 'utf8');
            
            const sigBytes = new Uint8Array(signature.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
            const pubKeyBytes = new Uint8Array(pubKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
            
            const isValid = await ed25519.verify(sigBytes, msgBytes, pubKeyBytes);
            return isValid && pubKey === expectedPubKey;
        } catch (error: any) {
            console.error('Verification error:', error);
            return false;
        }
    }
}
