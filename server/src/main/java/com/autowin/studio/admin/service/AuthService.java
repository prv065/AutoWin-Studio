package com.autowin.studio.admin.service;

import com.autowin.studio.admin.dto.EncryptionConfigResponse;
import com.autowin.studio.admin.dto.LoginRequest;
import com.autowin.studio.admin.dto.LoginResponse;
import com.autowin.studio.admin.dto.RefreshTokenRequest;
import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.*;
import com.autowin.studio.dal.mapper.*;
import com.autowin.studio.security.context.TenantContext;
import com.autowin.studio.security.util.JwtUtil;
import com.autowin.studio.security.util.PasswordUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final SysAdminMapper sysAdminMapper;
    private final PaasAdminMapper paasAdminMapper;
    private final UserMapper userMapper;
    private final EncryptionKeyMapper encryptionKeyMapper;
    private final LoginLogMapper loginLogMapper;
    private final JwtUtil jwtUtil;
    private final PasswordUtil passwordUtil;
    private final StringRedisTemplate redisTemplate;

    @Value("${autowin.aes.iv-base}")
    private String ivBase;

    @Value("${autowin.aes.random-prefix-length}")
    private int randomPrefixLength;

    public LoginResponse login(LoginRequest request, String ipAddress, String userAgent) {
        String userType = request.getUserType();
        if (userType == null || userType.isEmpty()) {
            userType = "user";
        }

        Object account = null;
        Long userId = null;
        String username = request.getUsername();
        String displayName = "";
        String role = "";
        Long orgId = null;
        String loginResult = "success";
        String failureReason = null;

        try {
            switch (userType) {
                case "sysadmin" -> {
                    SysAdmin admin = sysAdminMapper.selectOne(
                            new LambdaQueryWrapper<SysAdmin>().eq(SysAdmin::getUsername, username));
                    if (admin == null) {
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    if (admin.getStatus() != 1) {
                        throw new BusinessException(ErrorCode.AUTH_ACCOUNT_DISABLED);
                    }
                    if (!passwordUtil.verifyPassword(request.getPassword(), admin.getPasswordHash(), admin.getPasswordSalt())) {
                        loginResult = "failed_password";
                        failureReason = "密码错误";
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    account = admin;
                    userId = admin.getId();
                    displayName = admin.getDisplayName();
                    role = admin.getRole();
                    orgId = admin.getOrgId();

                    admin.setLastLoginAt(LocalDateTime.now());
                    admin.setLastLoginIp(ipAddress);
                    sysAdminMapper.updateById(admin);
                }
                case "paas_admin" -> {
                    PaasAdmin paasAdmin = paasAdminMapper.selectOne(
                            new LambdaQueryWrapper<PaasAdmin>().eq(PaasAdmin::getUsername, username));
                    if (paasAdmin == null) {
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    if (paasAdmin.getStatus() != 1) {
                        throw new BusinessException(ErrorCode.AUTH_ACCOUNT_DISABLED);
                    }
                    if (!passwordUtil.verifyPassword(request.getPassword(), paasAdmin.getPasswordHash(), paasAdmin.getPasswordSalt())) {
                        loginResult = "failed_password";
                        failureReason = "密码错误";
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    account = paasAdmin;
                    userId = paasAdmin.getId();
                    displayName = paasAdmin.getDisplayName();
                    role = paasAdmin.getRole();
                    orgId = 0L;

                    paasAdmin.setLastLoginAt(LocalDateTime.now());
                    paasAdmin.setLastLoginIp(ipAddress);
                    paasAdminMapper.updateById(paasAdmin);
                }
                default -> {
                    User user = userMapper.selectOne(
                            new LambdaQueryWrapper<User>().eq(User::getUsername, username));
                    if (user == null) {
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    if (user.getStatus() != 1) {
                        throw new BusinessException(ErrorCode.AUTH_ACCOUNT_DISABLED);
                    }
                    if (!passwordUtil.verifyPassword(request.getPassword(), user.getPasswordHash(), user.getPasswordSalt())) {
                        loginResult = "failed_password";
                        failureReason = "密码错误";
                        throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
                    }
                    account = user;
                    userId = user.getId();
                    displayName = user.getDisplayName();
                    role = user.getRole();
                    orgId = user.getOrgId();

                    user.setLastLoginAt(LocalDateTime.now());
                    user.setLastLoginIp(ipAddress);
                    userMapper.updateById(user);
                }
            }

            String accessToken = jwtUtil.generateAccessToken(userId, userType, username, role, orgId);
            String refreshToken = jwtUtil.generateRefreshToken(userId, userType);

            String tokenKey = "token:access:" + userId + ":" + userType;
            redisTemplate.opsForValue().set(tokenKey, accessToken, jwtUtil.getAccessTokenExpire(), TimeUnit.SECONDS);

            String refreshKey = "token:refresh:" + userId + ":" + userType;
            redisTemplate.opsForValue().set(refreshKey, refreshToken, jwtUtil.getRefreshTokenExpire(), TimeUnit.SECONDS);

            return LoginResponse.builder()
                    .accessToken(accessToken)
                    .refreshToken(refreshToken)
                    .expiresIn(jwtUtil.getAccessTokenExpire())
                    .userId(userId)
                    .username(username)
                    .displayName(displayName)
                    .role(role)
                    .userType(userType)
                    .orgId(orgId)
                    .build();

        } finally {
            LoginLog loginLog = new LoginLog();
            loginLog.setUsername(username);
            loginLog.setUserType(userType);
            loginLog.setDisplayName(displayName);
            loginLog.setDeviceName(request.getDeviceName());
            loginLog.setLoginTime(LocalDateTime.now());
            loginLog.setIpAddress(ipAddress);
            loginLog.setClientVersion(request.getClientVersion());
            loginLog.setBrowserInfo(userAgent);
            loginLog.setLoginResult(loginResult);
            loginLog.setFailureReason(failureReason);
            loginLog.setOrgId(orgId);
            loginLog.setPort("8681");
            loginLogMapper.insert(loginLog);
        }
    }

    public void logout(Long userId, String userType) {
        String tokenKey = "token:access:" + userId + ":" + userType;
        String refreshKey = "token:refresh:" + userId + ":" + userType;
        redisTemplate.delete(tokenKey);
        redisTemplate.delete(refreshKey);
    }

    public LoginResponse refreshToken(RefreshTokenRequest request) {
        if (!jwtUtil.validateToken(request.getRefreshToken())) {
            throw new BusinessException(ErrorCode.AUTH_TOKEN_EXPIRED);
        }

        String tokenType = jwtUtil.getTokenType(request.getRefreshToken());
        if (!"refresh".equals(tokenType)) {
            throw new BusinessException(ErrorCode.AUTH_TOKEN_INVALID);
        }

        Long userId = jwtUtil.getUserId(request.getRefreshToken());
        String userType = jwtUtil.getUserType(request.getRefreshToken());

        String refreshKey = "token:refresh:" + userId + ":" + userType;
        String storedToken = redisTemplate.opsForValue().get(refreshKey);
        if (storedToken == null || !storedToken.equals(request.getRefreshToken())) {
            throw new BusinessException(ErrorCode.AUTH_TOKEN_INVALID);
        }

        String username = "";
        String displayName = "";
        String role = "";
        Long orgId = 0L;

        switch (userType) {
            case "sysadmin" -> {
                SysAdmin admin = sysAdminMapper.selectById(userId);
                if (admin == null) throw new BusinessException(ErrorCode.AUTH_TOKEN_INVALID);
                username = admin.getUsername();
                displayName = admin.getDisplayName();
                role = admin.getRole();
                orgId = admin.getOrgId();
            }
            case "paas_admin" -> {
                PaasAdmin paasAdmin = paasAdminMapper.selectById(userId);
                if (paasAdmin == null) throw new BusinessException(ErrorCode.AUTH_TOKEN_INVALID);
                username = paasAdmin.getUsername();
                displayName = paasAdmin.getDisplayName();
                role = paasAdmin.getRole();
            }
            default -> {
                User user = userMapper.selectById(userId);
                if (user == null) throw new BusinessException(ErrorCode.AUTH_TOKEN_INVALID);
                username = user.getUsername();
                displayName = user.getDisplayName();
                role = user.getRole();
                orgId = user.getOrgId();
            }
        }

        String accessToken = jwtUtil.generateAccessToken(userId, userType, username, role, orgId);
        String newRefreshToken = jwtUtil.generateRefreshToken(userId, userType);

        String tokenKey = "token:access:" + userId + ":" + userType;
        redisTemplate.opsForValue().set(tokenKey, accessToken, jwtUtil.getAccessTokenExpire(), TimeUnit.SECONDS);
        redisTemplate.opsForValue().set(refreshKey, newRefreshToken, jwtUtil.getRefreshTokenExpire(), TimeUnit.SECONDS);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(jwtUtil.getAccessTokenExpire())
                .userId(userId)
                .username(username)
                .displayName(displayName)
                .role(role)
                .userType(userType)
                .orgId(orgId)
                .build();
    }

    public EncryptionConfigResponse getEncryptionConfig() {
        EncryptionKey activeKey = encryptionKeyMapper.selectOne(
                new LambdaQueryWrapper<EncryptionKey>()
                        .eq(EncryptionKey::getStatus, "active")
                        .orderByDesc(EncryptionKey::getCreatedAt)
                        .last("LIMIT 1"));

        if (activeKey == null) {
            return EncryptionConfigResponse.builder()
                    .keyId("default")
                    .aesKey("")
                    .ivBase(ivBase)
                    .randomPrefixLength(randomPrefixLength)
                    .build();
        }

        return EncryptionConfigResponse.builder()
                .keyId(activeKey.getKeyId())
                .aesKey(activeKey.getAesKey())
                .ivBase(ivBase)
                .randomPrefixLength(randomPrefixLength)
                .build();
    }

    public String generateNonce(String deviceId) {
        String nonce = java.util.UUID.randomUUID().toString().replace("-", "");
        String key = "nonce:" + deviceId + ":" + nonce;
        redisTemplate.opsForValue().set(key, "1", 2, TimeUnit.MINUTES);
        return nonce;
    }
}
