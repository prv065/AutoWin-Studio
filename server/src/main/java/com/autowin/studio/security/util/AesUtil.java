package com.autowin.studio.security.util;

import com.autowin.studio.dal.entity.EncryptionKey;
import com.autowin.studio.dal.mapper.EncryptionKeyMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

@Slf4j
@Component
public class AesUtil {

    @Value("${autowin.aes.iv-base}")
    private String ivBase;

    @Value("${autowin.aes.random-prefix-length}")
    private int randomPrefixLength;

    private final EncryptionKeyMapper encryptionKeyMapper;
    private static final int IV_LENGTH = 16;
    private static final String ALGORITHM = "AES/CBC/PKCS5Padding";
    private final SecureRandom random = new SecureRandom();

    public AesUtil(EncryptionKeyMapper encryptionKeyMapper) {
        this.encryptionKeyMapper = encryptionKeyMapper;
    }

    public String encrypt(String plaintext, String aesKeyHex) throws Exception {
        byte[] randomPrefix = new byte[randomPrefixLength];
        random.nextBytes(randomPrefix);

        byte[] plaintextBytes = plaintext.getBytes(StandardCharsets.UTF_8);
        byte[] fullPlaintext = new byte[randomPrefix.length + plaintextBytes.length];
        System.arraycopy(randomPrefix, 0, fullPlaintext, 0, randomPrefix.length);
        System.arraycopy(plaintextBytes, 0, fullPlaintext, randomPrefix.length, plaintextBytes.length);

        byte[] ivBytes = Arrays.copyOf(ivBase.getBytes(StandardCharsets.UTF_8), IV_LENGTH);
        byte[] keyBytes = hexToBytes(aesKeyHex);

        SecretKeySpec keySpec = new SecretKeySpec(keyBytes, "AES");
        IvParameterSpec ivSpec = new IvParameterSpec(ivBytes);

        Cipher cipher = Cipher.getInstance(ALGORITHM);
        cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec);

        byte[] encrypted = cipher.doFinal(fullPlaintext);
        return Base64.getEncoder().encodeToString(encrypted);
    }

    public String decrypt(String ciphertext, String aesKeyHex) throws Exception {
        byte[] ivBytes = Arrays.copyOf(ivBase.getBytes(StandardCharsets.UTF_8), IV_LENGTH);
        byte[] keyBytes = hexToBytes(aesKeyHex);

        SecretKeySpec keySpec = new SecretKeySpec(keyBytes, "AES");
        IvParameterSpec ivSpec = new IvParameterSpec(ivBytes);

        Cipher cipher = Cipher.getInstance(ALGORITHM);
        cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);

        byte[] decoded = Base64.getDecoder().decode(ciphertext);
        byte[] decrypted = cipher.doFinal(decoded);

        byte[] originalBytes = new byte[decrypted.length - randomPrefixLength];
        System.arraycopy(decrypted, randomPrefixLength, originalBytes, 0, originalBytes.length);

        return new String(originalBytes, StandardCharsets.UTF_8);
    }

    public String decryptByKeyId(String ciphertext, String keyId) throws Exception {
        String aesKey = resolveKey(keyId);
        if (aesKey != null && !aesKey.isEmpty()) {
            return decryptWithBase64Key(ciphertext, aesKey);
        }
        return ciphertext;
    }

    private String resolveKey(String keyId) {
        if (keyId == null || keyId.isEmpty() || "default".equals(keyId)) {
            EncryptionKey activeKey = encryptionKeyMapper.selectOne(
                    new LambdaQueryWrapper<EncryptionKey>()
                            .eq(EncryptionKey::getStatus, "active")
                            .orderByDesc(EncryptionKey::getCreatedAt)
                            .last("LIMIT 1"));
            return activeKey != null ? activeKey.getAesKey() : null;
        }

        EncryptionKey key = encryptionKeyMapper.selectOne(
                new LambdaQueryWrapper<EncryptionKey>()
                        .eq(EncryptionKey::getKeyId, keyId)
                        .eq(EncryptionKey::getStatus, "active"));
        return key != null ? key.getAesKey() : null;
    }

    public String decryptWithBase64Key(String ciphertext, String aesKeyBase64) throws Exception {
        byte[] keyBytes = Base64.getDecoder().decode(aesKeyBase64);
        byte[] ivBytes = Arrays.copyOf(ivBase.getBytes(StandardCharsets.UTF_8), IV_LENGTH);

        SecretKeySpec keySpec = new SecretKeySpec(keyBytes, "AES");
        IvParameterSpec ivSpec = new IvParameterSpec(ivBytes);

        Cipher cipher = Cipher.getInstance(ALGORITHM);
        cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);

        byte[] decoded = Base64.getDecoder().decode(ciphertext);
        byte[] decrypted = cipher.doFinal(decoded);

        byte[] originalBytes = new byte[decrypted.length - randomPrefixLength];
        System.arraycopy(decrypted, randomPrefixLength, originalBytes, 0, originalBytes.length);

        return new String(originalBytes, StandardCharsets.UTF_8);
    }

    private static byte[] hexToBytes(String hex) {
        int len = hex.length();
        byte[] data = new byte[len / 2];
        for (int i = 0; i < len; i += 2) {
            data[i / 2] = (byte) ((Character.digit(hex.charAt(i), 16) << 4)
                    + Character.digit(hex.charAt(i + 1), 16));
        }
        return data;
    }
}
