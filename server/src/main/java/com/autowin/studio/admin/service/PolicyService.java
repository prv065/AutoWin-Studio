package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.Policy;
import com.autowin.studio.dal.entity.PolicyFeature;
import com.autowin.studio.dal.entity.PolicyTarget;
import com.autowin.studio.dal.mapper.PolicyFeatureMapper;
import com.autowin.studio.dal.mapper.PolicyMapper;
import com.autowin.studio.dal.mapper.PolicyTargetMapper;
import com.autowin.studio.websocket.WebSocketSessionManager;
import com.autowin.studio.websocket.message.WsMessage;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PolicyService {

    private final PolicyMapper policyMapper;
    private final PolicyTargetMapper policyTargetMapper;
    private final PolicyFeatureMapper policyFeatureMapper;
    private final WebSocketSessionManager sessionManager;
    private final StringRedisTemplate redisTemplate;

    public PageResult<Policy> listPolicies(Long orgId, String type, String status,
                                            String keyword, int page, int pageSize) {
        LambdaQueryWrapper<Policy> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(Policy::getOrgId, orgId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(Policy::getType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Policy::getStatus, status);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Policy::getName, keyword);
        }
        wrapper.orderByDesc(Policy::getCreatedAt);

        Page<Policy> result = policyMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public Policy getPolicyById(Long id) {
        Policy policy = policyMapper.selectById(id);
        if (policy == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "策略不存在");
        }
        return policy;
    }

    @Transactional
    public Policy createPolicy(Policy policy) {
        Long count = policyMapper.selectCount(
                new LambdaQueryWrapper<Policy>()
                        .eq(Policy::getOrgId, policy.getOrgId())
                        .eq(Policy::getName, policy.getName()));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "策略名称已存在");
        }
        if (policy.getStatus() == null) {
            policy.setStatus("draft");
        }
        if (policy.getPriority() == null) {
            policy.setPriority(0);
        }
        policyMapper.insert(policy);
        return policy;
    }

    @Transactional
    public Policy updatePolicy(Long id, Policy updates) {
        Policy policy = getPolicyById(id);
        if (updates.getName() != null) policy.setName(updates.getName());
        if (updates.getType() != null) policy.setType(updates.getType());
        if (updates.getConfig() != null) policy.setConfig(updates.getConfig());
        if (updates.getDescription() != null) policy.setDescription(updates.getDescription());
        if (updates.getPriority() != null) policy.setPriority(updates.getPriority());
        if (updates.getStatus() != null) policy.setStatus(updates.getStatus());
        policyMapper.updateById(policy);
        return policy;
    }

    @Transactional
    public void deletePolicy(Long id) {
        getPolicyById(id);
        policyTargetMapper.delete(
                new LambdaQueryWrapper<PolicyTarget>().eq(PolicyTarget::getPolicyId, id));
        policyMapper.deleteById(id);
    }

    @Transactional
    public Policy publishPolicy(Long id) {
        Policy policy = getPolicyById(id);
        policy.setStatus("published");
        policyMapper.updateById(policy);
        return policy;
    }

    @Transactional
    public Policy disablePolicy(Long id) {
        Policy policy = getPolicyById(id);
        policy.setStatus("disabled");
        policyMapper.updateById(policy);
        return policy;
    }

    public List<PolicyTarget> getPolicyTargets(Long policyId) {
        getPolicyById(policyId);
        return policyTargetMapper.selectList(
                new LambdaQueryWrapper<PolicyTarget>().eq(PolicyTarget::getPolicyId, policyId));
    }

    @Transactional
    public PolicyTarget addTarget(Long policyId, String targetType, Long targetId) {
        getPolicyById(policyId);
        Long count = policyTargetMapper.selectCount(
                new LambdaQueryWrapper<PolicyTarget>()
                        .eq(PolicyTarget::getPolicyId, policyId)
                        .eq(PolicyTarget::getTargetType, targetType)
                        .eq(PolicyTarget::getTargetId, targetId));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "目标已存在");
        }
        PolicyTarget target = new PolicyTarget();
        target.setPolicyId(policyId);
        target.setTargetType(targetType);
        target.setTargetId(targetId);
        policyTargetMapper.insert(target);
        return target;
    }

    @Transactional
    public void removeTarget(Long policyId, Long targetId) {
        policyTargetMapper.delete(
                new LambdaQueryWrapper<PolicyTarget>()
                        .eq(PolicyTarget::getPolicyId, policyId)
                        .eq(PolicyTarget::getId, targetId));
    }

    public List<Policy> getEffectivePolicies(Long orgId, String type) {
        return policyMapper.selectList(
                new LambdaQueryWrapper<Policy>()
                        .eq(Policy::getOrgId, orgId)
                        .eq(Policy::getStatus, "published")
                        .eq(type != null && !type.isEmpty(), Policy::getType, type)
                        .orderByDesc(Policy::getPriority));
    }

    public List<PolicyFeature> getPolicyFeatures(Long policyId) {
        getPolicyById(policyId);
        return policyFeatureMapper.selectList(
                new LambdaQueryWrapper<PolicyFeature>()
                        .eq(PolicyFeature::getPolicyId, policyId)
                        .orderByAsc(PolicyFeature::getFeatureId));
    }

    @Transactional
    public List<PolicyFeature> setPolicyFeatures(Long policyId, List<PolicyFeature> features) {
        getPolicyById(policyId);

        policyFeatureMapper.delete(
                new LambdaQueryWrapper<PolicyFeature>().eq(PolicyFeature::getPolicyId, policyId));

        for (PolicyFeature feature : features) {
            feature.setPolicyId(policyId);
            policyFeatureMapper.insert(feature);
        }

        incrementPolicyVersion(policyId);
        notifyPolicyChange(policyId, "features_updated");

        return getPolicyFeatures(policyId);
    }

    @Transactional
    public PolicyFeature updateFeatureEnabled(Long policyId, String featureId, boolean enabled) {
        PolicyFeature feature = policyFeatureMapper.selectOne(
                new LambdaQueryWrapper<PolicyFeature>()
                        .eq(PolicyFeature::getPolicyId, policyId)
                        .eq(PolicyFeature::getFeatureId, featureId));
        if (feature == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "功能项不存在");
        }
        feature.setEnabled(enabled ? 1 : 0);
        policyFeatureMapper.updateById(feature);

        incrementPolicyVersion(policyId);
        notifyPolicyChange(policyId, "feature_toggled");

        return feature;
    }

    @Transactional
    public void incrementPolicyVersion(Long policyId) {
        Policy policy = getPolicyById(policyId);
        int newVersion = (policy.getVersion() != null ? policy.getVersion() : 0) + 1;
        policy.setVersion(newVersion);
        policyMapper.updateById(policy);

        String cacheKey = "policy:current:*:version";
        redisTemplate.delete(redisTemplate.keys("policy:current:*"));
        log.info("Policy version incremented: policyId={}, newVersion={}", policyId, newVersion);
    }

    private void notifyPolicyChange(Long policyId, String changeType) {
        List<PolicyTarget> targets = policyTargetMapper.selectList(
                new LambdaQueryWrapper<PolicyTarget>().eq(PolicyTarget::getPolicyId, policyId));

        for (PolicyTarget target : targets) {
            if ("user".equals(target.getTargetType())) {
                WsMessage message = WsMessage.of(WsMessage.Types.POLICY_UPDATE,
                        Map.of("policyId", policyId, "changeType", changeType,
                                "message", "策略已更新，请刷新"));
                sessionManager.sendToUser(target.getTargetId(), "user", message);
            } else if ("org".equals(target.getTargetType())) {
                WsMessage message = WsMessage.of(WsMessage.Types.POLICY_FORCE_REFRESH,
                        Map.of("policyId", policyId, "changeType", changeType));
                sessionManager.sendToAll(message);
            }
        }

        log.info("Policy change notification sent: policyId={}, changeType={}, targets={}",
                policyId, changeType, targets.size());
    }

    @Transactional
    public Policy publishPolicyWithFeatures(Long id) {
        Policy policy = getPolicyById(id);

        Long featureCount = policyFeatureMapper.selectCount(
                new LambdaQueryWrapper<PolicyFeature>().eq(PolicyFeature::getPolicyId, id));
        if (featureCount == 0) {
            initDefaultFeatures(id);
        }

        policy.setStatus("published");
        incrementPolicyVersion(id);
        policyMapper.updateById(policy);

        notifyPolicyChange(id, "published");

        return policy;
    }

    private void initDefaultFeatures(Long policyId) {
        String[][] defaultFeatures = {
                {"nettools.ping", "Ping 工具", "1"},
                {"nettools.traceroute", "Traceroute", "1"},
                {"nettools.dns", "DNS 查询", "1"},
                {"nettools.whois", "WHOIS 查询", "1"},
                {"nettools.portscan", "端口扫描", "1"},
                {"nettools.speedtest", "速度测试", "1"},
                {"testtools.password", "密码生成器", "1"},
                {"testtools.base64", "Base64 编解码", "1"},
                {"testtools.timestamp", "时间戳转换", "1"},
                {"testtools.url", "URL 编解码", "1"},
                {"monitor.dashboard", "监控仪表盘", "1"},
                {"monitor.alert", "告警管理", "1"},
                {"system.logs", "日志中心", "1"},
                {"system.routes", "路由管理", "1"}
        };

        for (String[] f : defaultFeatures) {
            PolicyFeature feature = new PolicyFeature();
            feature.setPolicyId(policyId);
            feature.setFeatureId(f[0]);
            feature.setFeatureName(f[1]);
            feature.setEnabled(Integer.parseInt(f[2]));
            policyFeatureMapper.insert(feature);
        }
    }
}
