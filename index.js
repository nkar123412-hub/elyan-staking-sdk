"use strict";
/**
 * @module ElyanStakingSDK
 * @description TypeScript SDK for the Elyan Staking system.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElyanStakingSDK = void 0;
const ed25519 = __importStar(require("@noble/ed25519"));
const axios_1 = __importDefault(require("axios"));
class ElyanStakingSDK {
    constructor(gateUrl, apiKey) {
        this.gateUrl = gateUrl;
        this.apiKey = apiKey;
    }
    async stake(wallet, amount) {
        const payload = { wallet, amount, timestamp: Date.now() };
        try {
            const response = await axios_1.default.post(`${this.gateUrl}/stake`, payload, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`Staking request failed: ${error.message}`);
        }
    }
    async submit(proof) {
        try {
            const response = await axios_1.default.post(`${this.gateUrl}/submit`, proof, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`Proof submission failed: ${error.message}`);
        }
    }
    async poll(txId) {
        try {
            const response = await axios_1.default.get(`${this.gateUrl}/poll/${txId}`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`Polling failed: ${error.message}`);
        }
    }
    async verify(verdict, expectedPubKey) {
        try {
            const { signature, pubKey, ...rest } = verdict;
            const message = JSON.stringify(rest, Object.keys(rest).sort());
            const sigBytes = new Uint8Array(signature.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
            const pubKeyBytes = new Uint8Array(pubKey.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
            const msgBytes = new TextEncoder().encode(message);
            const isValid = await ed25519.verify(sigBytes, msgBytes, pubKeyBytes);
            return isValid && pubKey === expectedPubKey;
        }
        catch (error) {
            return false;
        }
    }
}
exports.ElyanStakingSDK = ElyanStakingSDK;
