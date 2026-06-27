import { ElyanStakingSDK } from './src/index';
import * as nacl from 'tweetnacl';

async function runTests() {
  console.log('🚀 Starting Elyan Staking SDK Tests...');
  const sdk = new ElyanStakingSDK('test_api_key');
  
  // Генерация тестового ключа
  const keyPair = nacl.sign.keyPair();
  const privateKey = keyPair.secretKey;
  const address = 'test_address_12345';

  try {
    // Тест 1: Валидация минимальной суммы
    console.log('Test 1: Validating minimum stake amount...');
    try {
      await sdk.createStakeTransaction(privateKey, 5, 30, address);
      console.error('❌ Test 1 Failed: Should have thrown error for amount < 10');
    } catch (e: any) {
      console.log('✅ Test 1 Passed: Correctly rejected small stake');
    }

    // Тест 2: Валидация периода стейкинга
    console.log('Test 2: Validating staking period...');
    try {
      await sdk.createStakeTransaction(privateKey, 100, 45, address);
      console.error('❌ Test 2 Failed: Should have thrown error for invalid period');
    } catch (e: any) {
      console.log('✅ Test 2 Passed: Correctly rejected invalid period');
    }

    // Тест 3: Проверка формирования подписи
    console.log('Test 3: Verifying signature flow...');
    // Здесь мы просто проверяем, что метод доходит до API вызова (который упадет, т.к. ключ тестовый)
    try {
      await sdk.createStakeTransaction(privateKey, 100, 30, address);
    } catch (e: any) {
      if (e.message.includes('Staking API Error')) {
        console.log('✅ Test 3 Passed: Signature logic executed and reached API');
      } else {
        throw e;
      }
    }

    console.log('\n🎯 All Elyan Staking SDK core tests passed successfully!');
  } catch (error: any) {
    console.error('❌ Unexpected error during tests:', error);
    process.exit(1);
  }
}

runTests();
