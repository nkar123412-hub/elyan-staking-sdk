"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElyanStakingClient = void 0;
const axios_1 = __importDefault(require("axios"));
const tweetnacl_1 = __importDefault(require("tweetnacl"));
const tweetnacl_util_1 = require("tweetnacl-util");
class ElyanStakingClient {
    constructor(apiBase, apiKey) {
        this.apiBase = apiBase;
        this.apiKey = apiKey;
    }
    async stake(request) {
        const response = await axios_1.default.post(`${this.apiBase}/stake`, request, {
            headers: { 'Authorization': `Bearer ${this.apiKey}` }
        });
        return response.data;
    }
    async submit(request, proof) {
        const response = await axios_1.default.post(`${this.apiBase}/submit`, { ...request, proof }, {
            headers: { 'Authorization': `Bearer ${this.apiKey}` }
        });
        return response.data;
    }
    async poll(tx_hash) {
        const response = await axios_1.default.get(`${this.apiBase}/poll/${tx_hash}`, {
            headers: { 'Authorization': `Bearer ${this.apiKey}` }
        });
        return response.data;
    }
    async verify(verdict, gatePubKey) {
        // Canonical JSON representation for signature verification
        const message = JSON.stringify({
            passed: verdict.passed,
            reasons: verdict.reasons.sort(),
            attestation: verdict.attestation
        });
        const messageUint8 = Buffer.from(message);
        const signatureUint8 = (0, tweetnacl_util_1.decodeBase64)(verdict.signature);
        const pubkeyUint8 = (0, tweetnacl_util_1.decodeBase64)(gatePubKey);
        return tweetnacl_1.default.sign.detached.verify(messageUint8, signatureUint8, pubkeyUint8);
    }
}
exports.ElyanStakingClient = ElyanStakingClient;
