import * as nacl from 'tweetnacl';
import * as axios from 'axios';
import { AxiosInstance } from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ElyanStakingClient', () => {
  const baseUrl = 'https://api.elyan.labs';
  const apiKey = 'test-api-key';
  const pubkeyHex = '0000000000000000000000000000000000000000000000000000000000000000';
  
  const createClient = (pk: string) => {
    return new (require('../src/index').ElyanStakingClient)(baseUrl, apiKey, pk);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.create.mockReturnValue({
      post: jest.fn(),
      get: jest.fn(),
    } as any);
  });

  it('should successfully stake when signature is valid', async () => {
    const keyPair = nacl.sign.keyPair();
    const actualPubkeyHex = Buffer.from(keyPair.publicKey).toString('hex');
    const clientWithKey = createClient(actualPubkeyHex);
    
    const message = JSON.stringify({ status: 'accepted', verdict: 'valid' });
    const signature = nacl.sign.detached(Buffer.from(message), keyPair.secretKey);
    
    const mockVerdict: any = {
      status: 'accepted',
      verdict: 'valid',
      signature: Buffer.from(signature).toString('hex'),
      pubkey: actualPubkeyHex
    };

    const axiosInstance = mockedAxios.create();
    (axiosInstance.post as jest.Mock).mockResolvedValue({ data: mockVerdict });

    const result = await clientWithKey.stake({ miner_id: 'rtc123', amount: 10, proof: 'proof-data' });
    expect(result.status).toBe('accepted');
  });

  it('should throw error when signature is invalid', async () => {
    const client = createClient(pubkeyHex);
    const keyPair = nacl.sign.keyPair(); // Use a valid signature but wrong key
    const message = JSON.stringify({ status: 'rejected', verdict: 'invalid' });
    const signature = nacl.sign.detached(Buffer.from(message), keyPair.secretKey);
    
    const mockVerdict: any = {
      status: 'rejected',
      verdict: 'invalid',
      signature: Buffer.from(signature).toString('hex'),
      pubkey: pubkeyHex
    };

    const axiosInstance = mockedAxios.create();
    (axiosInstance.post as jest.Mock).mockResolvedValue({ data: mockVerdict });

    await expect(client.stake({ miner_id: 'rtc123', amount: 10, proof: 'proof-data' })).rejects.toThrow('Invalid verdict signature');
  });

  it('should handle API error (bad API key)', async () => {
    const client = createClient(pubkeyHex);
    
    const axiosInstance = mockedAxios.create();
    (axiosInstance.post as jest.Mock).mockRejectedValue(new Error('Request failed with status code 401'));

    await expect(client.stake({ miner_id: 'rtc123', amount: 10, proof: 'proof-data' })).rejects.toThrow('Request failed with status code 401');
  });
});
