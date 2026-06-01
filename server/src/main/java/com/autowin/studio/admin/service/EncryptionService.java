package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.EncryptionKey;
import com.autowin.studio.dal.mapper.EncryptionKeyMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class EncryptionService {

    private final EncryptionKeyMapper encryptionKeyMapper;
    private final StringRedisTemplate redisTemplate;

    private static final String NONCE_PREFIX = "nonce:";
    private static final int NONCE_EXPIRE_SECONDS = 300;

    public EncryptionKey getActiveKey() {
        EncryptionKey key = encryptionKeyMapper.selectOne(
                new LambdaQueryWrapper<EncryptionKey>()
                        .eq(EncryptionKey::getStatus, "active")
                        .orderByDesc(EncryptionKey::getCreatedAt)
                        .last("LIMIT 1"));
        if (key == null) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "没有可用的加密密钥，请联系管理员");
        }
        return key;
    }

    @Transactional
    public EncryptionKey rotateKey() {
        EncryptionKey oldKey = getActiveKey();
        if (oldKey != null) {
            oldKey.setStatus("rotated");
            oldKey.setRotatedAt(LocalDateTime.now());
            encryptionKeyMapper.updateById(oldKey);
        }

        String keyId = "key-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"))
                + "-" + String.format("%04d", ThreadLocalRandom.current().nextInt(10000));

        EncryptionKey newKey = new EncryptionKey();
        newKey.setKeyId(keyId);
        newKey.setAesKey(generateAesKey());
        newKey.setStatus("active");
        encryptionKeyMapper.insert(newKey);

        log.info("Encryption key rotated: new keyId={}", keyId);
        return newKey;
    }

    public String generateNonce() {
        String nonce = UUID.randomUUID().toString().replace("-", "");
        String key = NONCE_PREFIX + nonce;
        redisTemplate.opsForValue().set(key, "1", NONCE_EXPIRE_SECONDS, TimeUnit.SECONDS);
        return nonce;
    }

    public boolean validateNonce(String nonce) {
        if (nonce == null || nonce.isEmpty()) {
            return false;
        }
        String key = NONCE_PREFIX + nonce;
        Boolean deleted = redisTemplate.delete(key);
        return Boolean.TRUE.equals(deleted);
    }

    public boolean verifyKeyId(String keyId) {
        if (keyId == null || keyId.isEmpty()) {
            return false;
        }
        Long count = encryptionKeyMapper.selectCount(
                new LambdaQueryWrapper<EncryptionKey>()
                        .eq(EncryptionKey::getKeyId, keyId)
                        .in(EncryptionKey::getStatus, "active", "rotated"));
        return count > 0;
    }

    private String generateAesKey() {
        byte[] keyBytes = new byte[32];
        ThreadLocalRandom.current().nextBytes(keyBytes);
        StringBuilder sb = new StringBuilder();
        for (byte b : keyBytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
