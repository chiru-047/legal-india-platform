const crypto = require('crypto');
const fs = require('fs');

const ALGORITHM = 'aes-256-gcm';
// Ensure a 32-byte key is used.
const getKey = () => {
    const secret = process.env.DOCUMENT_ENCRYPTION_KEY || 'legal_india_secure_default_secret_key';
    // Hash the secret to ensure it's exactly 32 bytes for AES-256
    return crypto.createHash('sha256').update(secret).digest();
};

const documentSecurityService = {
    // Generate SHA-256 hash for a file
    generateFileHash: (filePath) => {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash('sha256');
            const stream = fs.createReadStream(filePath);
            stream.on('data', (data) => hash.update(data));
            stream.on('end', () => resolve(hash.digest('hex')));
            stream.on('error', reject);
        });
    },

    // Encrypt file 
    encryptFile: async (inputPath, outputPath) => {
        return new Promise((resolve, reject) => {
            const iv = crypto.randomBytes(16);
            const key = getKey();
            const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
            
            const input = fs.createReadStream(inputPath);
            const output = fs.createWriteStream(outputPath);

            input.pipe(cipher).pipe(output);

            output.on('finish', () => {
                const authTag = cipher.getAuthTag().toString('hex');
                resolve({
                    iv: iv.toString('hex'),
                    authTag
                });
            });

            output.on('error', reject);
            input.on('error', reject);
        });
    },

    // Decrypt file
    decryptFile: async (inputPath, outputPath, ivHex, authTagHex) => {
        return new Promise((resolve, reject) => {
            try {
                const iv = Buffer.from(ivHex, 'hex');
                const authTag = Buffer.from(authTagHex, 'hex');
                const key = getKey();
                const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
                decipher.setAuthTag(authTag);

                const input = fs.createReadStream(inputPath);
                const output = fs.createWriteStream(outputPath);

                input.pipe(decipher).pipe(output);

                output.on('finish', () => resolve(true));
                output.on('error', reject);
                input.on('error', reject);
            } catch (err) {
                reject(err);
            }
        });
    }
};

module.exports = documentSecurityService;
