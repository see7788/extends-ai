import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { AsyncEntry } from '@napi-rs/keyring';
import type { CredentialEncryption } from './sdk/types.ts';

const keySize = 32;
const nonceSize = 12;
const tagSize = 16;
const formatVersion = 1;
const keyService = 'extends-ai.webchat-codex.siwc';

export default (userId: string): CredentialEncryption => {
  if (!userId) throw new Error('A user id is required for SIWC credential storage.');

  const entry = new AsyncEntry(
    keyService,
    createHash('sha256').update(userId).digest('hex'),
  );
  let keyPromise: Promise<Buffer> | undefined;

  const getKey = async (): Promise<Buffer> => {
    if (keyPromise !== undefined) return keyPromise;
    keyPromise = (async () => {
      const stored = await entry.getSecret();
      if (stored !== null) {
        const key = Buffer.from(stored);
        if (key.length !== keySize) throw new Error('The SIWC keyring entry has an invalid key length.');
        return key;
      }

      await entry.setSecret(randomBytes(keySize));
      const created = await entry.getSecret();
      if (created === null) throw new Error('The SIWC keyring entry could not be read after creation.');
      const key = Buffer.from(created);
      if (key.length !== keySize) throw new Error('The SIWC keyring entry has an invalid key length.');
      return key;
    })().catch((error) => {
      keyPromise = undefined;
      throw error;
    });
    return keyPromise;
  };

  return {
    id: 'napi-keyring-aes-256-gcm-v1',
    async isAvailable() {
      try {
        await getKey();
        return true;
      } catch {
        return false;
      }
    },
    async encrypt(plaintext: string) {
      const nonce = randomBytes(nonceSize);
      const cipher = createCipheriv('aes-256-gcm', await getKey(), nonce);
      const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
      return Buffer.concat([Buffer.from([formatVersion]), nonce, cipher.getAuthTag(), ciphertext]);
    },
    async decrypt(ciphertext: Uint8Array) {
      const payload = Buffer.from(ciphertext);
      if (payload.length < 1 + nonceSize + tagSize || payload[0] !== formatVersion) {
        throw new Error('The SIWC credential payload has an unsupported format.');
      }
      const nonce = payload.subarray(1, 1 + nonceSize);
      const tag = payload.subarray(1 + nonceSize, 1 + nonceSize + tagSize);
      const encrypted = payload.subarray(1 + nonceSize + tagSize);
      const decipher = createDecipheriv('aes-256-gcm', await getKey(), nonce);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    },
  };
};
