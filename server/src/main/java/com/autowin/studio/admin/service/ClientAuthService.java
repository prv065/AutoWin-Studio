package com.autowin.studio.admin.service;

import com.autowin.studio.admin.dto.ClientLoginRequest;
import com.autowin.studio.admin.dto.ClientLoginResponse;
import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.*;
import com.autowin.studio.dal.mapper.*;
import com.autowin.studio.security.util.JwtUtil;
import com.autowin.studio.security.util.PasswordUtil;
import com.autowin.studio.security.util.AesUtil;
import com.autowin.studio.websocket.WebSocketSessionManager;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClientAuthService {

    private final UserMapper userMapper;
    private final OrganizationMapper organizationMapper;
    private final DeviceMapper deviceMapper;
    private final LoginLogMapper loginLogMapper;
    private final PolicyMapper policyMapper;
    private final PolicyTargetMapper policyTargetMapper;
    private final JwtUtil jwtUtil;
    private final PasswordUtil passwordUtil;
    private final AesUtil aesUtil;
    private final StringRedisTemplate redisTemplate;
    private final WebSocketSessionManager sessionManager;

    private static final long TIMESTAMP_WINDOW_SECONDS = 120;
    private static final int MAX_LOGIN_ATTEMPTS = 5;
    private static final long LOCK_DURATION_MINUTES = 15;

    @Transactional
    public ClientLoginResponse clientLogin(ClientLoginRequest request, String ipAddress, String userAgent) {
        validateTimestamp(request.getTimestamp());
        validateNonce(request.getNonce(), request.getDeviceId());

        String username = request.getUsername();
        String tenantId = request.getTenantId();

        Organization org = organizationMapper.selectOne(
                new LambdaQueryWrapper<Organization>()
                        .eq(Organization::getTenantId, Long.parseLong(tenantId))
                        .eq(Organization::getStatus, 1));
        if (org == null) {
            throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS, "租户不存在或已禁用");
        }

        User user = userMapper.selectOne(
                new LambdaQueryWrapper<User>()
                        .eq(User::getOrgId, org.getId())
                        .eq(User::getUsername, username));
        if (user == null) {
            throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
        }

        checkLoginAttempts(user);

        if (user.getStatus() != 1) {
            throw new BusinessException(ErrorCode.AUTH_ACCOUNT_DISABLED);
        }

        if (org.getStatus() != 1) {
            throw new BusinessException(ErrorCode.AUTH_ORG_DISABLED);
        }

        String decryptedPassword = decryptPassword(request.getPassword(), request.getKeyId());
        if (!passwordUtil.verifyPassword(decryptedPassword, user.getPasswordHash(), user.getPasswordSalt())) {
            incrementLoginAttempts(user);
            throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS);
        }

        resetLoginAttempts(user);

        int maxDevices = user.getMaxDevices() != null ? user.getMaxDevices() : 3;
        checkAndEnforceDeviceLimit(user, request.getDeviceId(), maxDevices);

        Device device = bindOrUpdateDevice(user, org, request, ipAddress);

        String accessToken = jwtUtil.generateAccessToken(user.getId(), "user", user.getUsername(), user.getRole(), user.getOrgId());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId(), "user");

        storeTokens(user.getId(), accessToken, refreshToken);

        ClientLoginResponse.PolicyData policyData = buildPolicyData(user, org);

        user.setLastLoginAt(LocalDateTime.now());
        user.setLastLoginIp(ipAddress);
        userMapper.updateById(user);

        device.setStatus("online");
        device.setLastLoginAt(LocalDateTime.now());
        deviceMapper.updateById(device);

        recordLoginLog(user, org, request, ipAddress, userAgent, "success", null);

        return ClientLoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenExpiresIn(jwtUtil.getAccessTokenExpire())
                .userInfo(ClientLoginResponse.UserInfo.builder()
                        .userId(user.getId())
                        .username(user.getUsername())
                        .displayName(user.getDisplayName())
                        .role(user.getRole())
                        .orgId(user.getOrgId())
                        .orgName(org.getName())
                        .email(user.getEmail())
                        .build())
                .policy(policyData)
                .serverTime(LocalDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME))
                .build();
    }

    private void validateTimestamp(Long timestamp) {
        long now = System.currentTimeMillis() / 1000;
        if (Math.abs(now - timestamp) > TIMESTAMP_WINDOW_SECONDS) {
            throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS, "请求时间戳超出有效窗口");
        }
    }

    private void validateNonce(String nonce, String deviceId) {
        String key = "nonce:" + deviceId + ":" + nonce;
        Boolean exists = redisTemplate.hasKey(key);
        if (Boolean.TRUE.equals(exists)) {
            throw new BusinessException(ErrorCode.AUTH_BAD_CREDENTIALS, "nonce已被使用");
        }
        redisTemplate.opsForValue().set(key, "1", 3, TimeUnit.MINUTES);
    }

    private String decryptPassword(String encryptedPassword, String keyId) {
        try {
            return aesUtil.decryptByKeyId(encryptedPassword, keyId);
        } catch (Exception e) {
            log.warn("Password decryption failed, using raw value: {}", e.getMessage());
            return encryptedPassword;
        }
    }

    private void checkLoginAttempts(User user) {
        String lockKey = "login:lock:" + user.getId();
        String locked = redisTemplate.opsForValue().get(lockKey);
        if (locked != null) {
            throw new BusinessException(ErrorCode.AUTH_LOGIN_BUSY, "登录尝试过多，请稍后重试");
        }

        String attemptsKey = "login:attempts:" + user.getId();
        String attemptsStr = redisTemplate.opsForValue().get(attemptsKey);
        if (attemptsStr != null && Integer.parseInt(attemptsStr) >= MAX_LOGIN_ATTEMPTS) {
            redisTemplate.opsForValue().set(lockKey, "1", LOCK_DURATION_MINUTES, TimeUnit.MINUTES);
            redisTemplate.delete(attemptsKey);
            throw new BusinessException(ErrorCode.AUTH_LOGIN_BUSY, "登录尝试过多，账户已锁定15分钟");
        }
    }

    private void incrementLoginAttempts(User user) {
        String attemptsKey = "login:attempts:" + user.getId();
        Long attempts = redisTemplate.opsForValue().increment(attemptsKey);
        if (attempts != null && attempts == 1) {
            redisTemplate.expire(attemptsKey, LOCK_DURATION_MINUTES, TimeUnit.MINUTES);
        }
    }

    private void resetLoginAttempts(User user) {
        redisTemplate.delete("login:attempts:" + user.getId());
        redisTemplate.delete("login:lock:" + user.getId());
    }

    private void checkAndEnforceDeviceLimit(User user, String deviceId, int maxDevices) {
        Long boundCount = deviceMapper.selectCount(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getUserId, user.getId())
                        .ne(Device::getStatus, "disabled"));

        Device existingDevice = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getUserId, user.getId())
                        .eq(Device::getDeviceId, deviceId));

        if (existingDevice != null) {
            return;
        }

        if (boundCount >= maxDevices) {
            Device oldestDevice = deviceMapper.selectOne(
                    new LambdaQueryWrapper<Device>()
                            .eq(Device::getUserId, user.getId())
                            .ne(Device::getStatus, "disabled")
                            .orderByAsc(Device::getLastHeartbeatAt)
                            .last("LIMIT 1"));

            if (oldestDevice != null) {
                oldestDevice.setStatus("disabled");
                oldestDevice.setUnboundAt(LocalDateTime.now());
                deviceMapper.updateById(oldestDevice);

                sessionManager.closeSession(user.getId(), "user", oldestDevice.getDeviceId(), "设备数超限，最早设备已自动解绑");
                log.info("Auto-unbound oldest device: userId={}, deviceId={}", user.getId(), oldestDevice.getDeviceId());
            }
        }
    }

    @Transactional
    protected Device bindOrUpdateDevice(User user, Organization org, ClientLoginRequest request, String ipAddress) {
        Device device = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getUserId, user.getId())
                        .eq(Device::getDeviceId, request.getDeviceId()));

        if (device == null) {
            device = new Device();
            device.setUserId(user.getId());
            device.setOrgId(org.getId());
            device.setDeviceId(request.getDeviceId());
            device.setDeviceName(request.getDeviceName() != null ? request.getDeviceName() : "Unknown");
            device.setPlatform(parsePlatform(request.getPlatform()));
            device.setOsVersion(request.getOsInfo());
            device.setAppVersion(request.getClientVersion());
            device.setIpAddress(ipAddress);
            device.setStatus("online");
            device.setBoundAt(LocalDateTime.now());
            device.setLastLoginAt(LocalDateTime.now());
            device.setLastHeartbeatAt(LocalDateTime.now());
            deviceMapper.insert(device);
            log.info("New device bound: userId={}, deviceId={}", user.getId(), request.getDeviceId());
        } else {
            if ("disabled".equals(device.getStatus())) {
                throw new BusinessException(ErrorCode.AUTH_DEVICE_UNBOUND, "设备已被解绑");
            }
            device.setDeviceName(request.getDeviceName() != null ? request.getDeviceName() : device.getDeviceName());
            device.setOsVersion(request.getOsInfo() != null ? request.getOsInfo() : device.getOsVersion());
            device.setAppVersion(request.getClientVersion() != null ? request.getClientVersion() : device.getAppVersion());
            device.setIpAddress(ipAddress);
            device.setLastHeartbeatAt(LocalDateTime.now());
            deviceMapper.updateById(device);
        }

        return device;
    }

    private String parsePlatform(String platform) {
        if (platform == null) return "windows";
        String lower = platform.toLowerCase();
        if (lower.contains("win")) return "windows";
        if (lower.contains("mac") || lower.contains("darwin")) return "macos";
        if (lower.contains("ubuntu") || lower.contains("linux")) return "ubuntu";
        if (lower.contains("ios")) return "ios";
        if (lower.contains("android")) return "android";
        return "windows";
    }

    private void storeTokens(Long userId, String accessToken, String refreshToken) {
        String tokenKey = "token:access:" + userId + ":user";
        redisTemplate.opsForValue().set(tokenKey, accessToken, jwtUtil.getAccessTokenExpire(), TimeUnit.SECONDS);

        String refreshKey = "token:refresh:" + userId + ":user";
        redisTemplate.opsForValue().set(refreshKey, refreshToken, jwtUtil.getRefreshTokenExpire(), TimeUnit.SECONDS);
    }

    private ClientLoginResponse.PolicyData buildPolicyData(User user, Organization org) {
        List<PolicyTarget> targets = policyTargetMapper.selectList(
                new LambdaQueryWrapper<PolicyTarget>()
                        .eq(PolicyTarget::getTargetType, "user")
                        .eq(PolicyTarget::getTargetId, user.getId()));

        if (targets.isEmpty()) {
            targets = policyTargetMapper.selectList(
                    new LambdaQueryWrapper<PolicyTarget>()
                            .eq(PolicyTarget::getTargetType, "org")
                            .eq(PolicyTarget::getTargetId, org.getId()));
        }

        if (targets.isEmpty()) {
            return ClientLoginResponse.PolicyData.builder()
                    .hasPolicy(false)
                    .features(List.of())
                    .settings(ClientLoginResponse.PolicySettings.builder()
                            .keepAlive(false)
                            .heartbeatInterval(0)
                            .maxOfflineMinutes(0)
                            .policyRefreshInterval(300)
                            .build())
                    .build();
        }

        Policy effectivePolicy = null;
        for (PolicyTarget target : targets) {
            Policy policy = policyMapper.selectOne(
                    new LambdaQueryWrapper<Policy>()
                            .eq(Policy::getId, target.getPolicyId())
                            .eq(Policy::getStatus, "published")
                            .orderByDesc(Policy::getPriority)
                            .last("LIMIT 1"));
            if (policy != null) {
                effectivePolicy = policy;
                break;
            }
        }

        if (effectivePolicy == null) {
            return ClientLoginResponse.PolicyData.builder()
                    .hasPolicy(false)
                    .features(List.of())
                    .settings(ClientLoginResponse.PolicySettings.builder()
                            .keepAlive(false)
                            .heartbeatInterval(0)
                            .maxOfflineMinutes(0)
                            .policyRefreshInterval(300)
                            .build())
                    .build();
        }

        List<ClientLoginResponse.FeatureItem> features = parseFeaturesFromConfig(effectivePolicy.getConfig());

        return ClientLoginResponse.PolicyData.builder()
                .hasPolicy(true)
                .policyId(effectivePolicy.getId())
                .policyName(effectivePolicy.getName())
                .version(effectivePolicy.getPriority())
                .features(features)
                .settings(ClientLoginResponse.PolicySettings.builder()
                        .keepAlive(true)
                        .heartbeatInterval(30)
                        .maxOfflineMinutes(60)
                        .policyRefreshInterval(300)
                        .build())
                .build();
    }

    private List<ClientLoginResponse.FeatureItem> parseFeaturesFromConfig(String configJson) {
        List<ClientLoginResponse.FeatureItem> features = new ArrayList<>();
        if (configJson == null || configJson.isEmpty()) {
            return getDefaultFeatures();
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(configJson);

            if (root.has("features") && root.get("features").isObject()) {
                com.fasterxml.jackson.databind.JsonNode featuresNode = root.get("features");
                Iterator<Map.Entry<String, com.fasterxml.jackson.databind.JsonNode>> fields = featuresNode.fields();
                while (fields.hasNext()) {
                    Map.Entry<String, com.fasterxml.jackson.databind.JsonNode> entry = fields.next();
                    String featureId = entry.getKey();
                    boolean enabled = entry.getValue().asBoolean(false);
                    features.add(ClientLoginResponse.FeatureItem.builder()
                            .id(featureId)
                            .name(getFeatureDisplayName(featureId))
                            .enabled(enabled)
                            .build());
                }
            }

            if (features.isEmpty()) {
                return getDefaultFeatures();
            }
        } catch (Exception e) {
            log.warn("Failed to parse policy config, using defaults: {}", e.getMessage());
            return getDefaultFeatures();
        }

        return features;
    }

    private List<ClientLoginResponse.FeatureItem> getDefaultFeatures() {
        return List.of(
                ClientLoginResponse.FeatureItem.builder().id("nettools.ping").name("Ping 工具").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("nettools.traceroute").name("Traceroute").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("nettools.dns").name("DNS 查询").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("nettools.whois").name("WHOIS 查询").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("nettools.portscan").name("端口扫描").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("nettools.speedtest").name("速度测试").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("testtools.password").name("密码生成器").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("testtools.base64").name("Base64 编解码").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("testtools.timestamp").name("时间戳转换").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("testtools.url").name("URL 编解码").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("monitor.dashboard").name("监控仪表盘").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("monitor.alert").name("告警管理").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("system.logs").name("日志中心").enabled(true).build(),
                ClientLoginResponse.FeatureItem.builder().id("system.routes").name("路由管理").enabled(true).build()
        );
    }

    private String getFeatureDisplayName(String featureId) {
        Map<String, String> nameMap = Map.ofEntries(
                Map.entry("nettools.ping", "Ping 工具"),
                Map.entry("nettools.traceroute", "Traceroute"),
                Map.entry("nettools.dns", "DNS 查询"),
                Map.entry("nettools.whois", "WHOIS 查询"),
                Map.entry("nettools.portscan", "端口扫描"),
                Map.entry("nettools.speedtest", "速度测试"),
                Map.entry("testtools.password", "密码生成器"),
                Map.entry("testtools.base64", "Base64 编解码"),
                Map.entry("testtools.timestamp", "时间戳转换"),
                Map.entry("testtools.url", "URL 编解码"),
                Map.entry("monitor.dashboard", "监控仪表盘"),
                Map.entry("monitor.alert", "告警管理"),
                Map.entry("system.logs", "日志中心"),
                Map.entry("system.routes", "路由管理")
        );
        return nameMap.getOrDefault(featureId, featureId);
    }

    private void recordLoginLog(User user, Organization org, ClientLoginRequest request,
                                String ipAddress, String userAgent, String result, String reason) {
        LoginLog loginLog = new LoginLog();
        loginLog.setUsername(user.getUsername());
        loginLog.setUserType("user");
        loginLog.setDisplayName(user.getDisplayName());
        loginLog.setDeviceName(request.getDeviceName());
        loginLog.setLoginTime(LocalDateTime.now());
        loginLog.setIpAddress(ipAddress);
        loginLog.setClientVersion(request.getClientVersion());
        loginLog.setBrowserInfo(userAgent);
        loginLog.setLoginResult(result);
        loginLog.setFailureReason(reason);
        loginLog.setOrgId(org.getId());
        loginLog.setPort("8080");
        loginLogMapper.insert(loginLog);
    }

    public void clientLogout(Long userId, String userType) {
        String tokenKey = "token:access:" + userId + ":" + userType;
        String refreshKey = "token:refresh:" + userId + ":" + userType;
        redisTemplate.delete(tokenKey);
        redisTemplate.delete(refreshKey);

        sessionManager.closeSession(userId, userType, null, "用户主动登出");
    }
}
