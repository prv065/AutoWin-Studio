package com.autowin.studio.admin.service;

import com.autowin.studio.admin.dto.ClientLoginResponse;
import com.autowin.studio.dal.entity.Organization;
import com.autowin.studio.dal.entity.Policy;
import com.autowin.studio.dal.entity.PolicyTarget;
import com.autowin.studio.dal.entity.User;
import com.autowin.studio.dal.mapper.OrganizationMapper;
import com.autowin.studio.dal.mapper.PolicyMapper;
import com.autowin.studio.dal.mapper.PolicyTargetMapper;
import com.autowin.studio.dal.mapper.UserMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClientPolicyService {

    private final PolicyMapper policyMapper;
    private final PolicyTargetMapper policyTargetMapper;
    private final UserMapper userMapper;
    private final OrganizationMapper organizationMapper;
    private final StringRedisTemplate redisTemplate;

    private static final String POLICY_CACHE_PREFIX = "policy:current:";
    private static final long POLICY_CACHE_TTL_SECONDS = 300;

    public ClientLoginResponse.PolicyData getCurrentPolicy(Long userId, String userType, Long orgId, Integer clientVersion) {
        String cacheKey = POLICY_CACHE_PREFIX + userId;
        if (clientVersion != null) {
            String cachedVersion = redisTemplate.opsForValue().get(cacheKey + ":version");
            if (cachedVersion != null && cachedVersion.equals(String.valueOf(clientVersion))) {
                return null;
            }
        }

        User user = userMapper.selectById(userId);
        if (user == null) {
            return buildNoPolicy();
        }

        Organization org = organizationMapper.selectById(orgId != null ? orgId : user.getOrgId());
        if (org == null) {
            return buildNoPolicy();
        }

        List<PolicyTarget> targets = new ArrayList<>();

        List<PolicyTarget> userTargets = policyTargetMapper.selectList(
                new LambdaQueryWrapper<PolicyTarget>()
                        .eq(PolicyTarget::getTargetType, "user")
                        .eq(PolicyTarget::getTargetId, userId));
        targets.addAll(userTargets);

        List<PolicyTarget> orgTargets = policyTargetMapper.selectList(
                new LambdaQueryWrapper<PolicyTarget>()
                        .eq(PolicyTarget::getTargetType, "org")
                        .eq(PolicyTarget::getTargetId, org.getId()));
        targets.addAll(orgTargets);

        if (targets.isEmpty()) {
            return buildNoPolicy();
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
            return buildNoPolicy();
        }

        List<ClientLoginResponse.FeatureItem> features = parseFeaturesFromConfig(effectivePolicy.getConfig());

        ClientLoginResponse.PolicyData policyData = ClientLoginResponse.PolicyData.builder()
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

        redisTemplate.opsForValue().set(cacheKey + ":version", String.valueOf(effectivePolicy.getPriority()),
                POLICY_CACHE_TTL_SECONDS, TimeUnit.SECONDS);

        return policyData;
    }

    private ClientLoginResponse.PolicyData buildNoPolicy() {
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
            log.warn("Failed to parse policy config: {}", e.getMessage());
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
}
