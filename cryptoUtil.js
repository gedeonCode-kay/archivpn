// cryptoUtil.js
import crypto from 'crypto';
import zlib from 'zlib';

// Chiffrement AES
export function encrypt(data, key) {
    const cipher = crypto.createCipher('aes-256-cbc', key);
    let encrypted = cipher.update(data, null, 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
}

export function decrypt(data, key) {
    const decipher = crypto.createDecipher('aes-256-cbc', key);
    let decrypted = decipher.update(data, 'hex', null);
    decrypted += decipher.final(null);
    return Buffer.from(decrypted);
}

// Compression / Décompression
export function compress(data) {
    return zlib.deflateSync(data).toString('hex');
}

export function decompress(data) {
    return zlib.inflateSync(Buffer.from(data, 'hex'));
}
