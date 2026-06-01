package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.AlertRecord;
import com.autowin.studio.dal.entity.AlertRule;
import com.autowin.studio.dal.entity.AlertSilence;
import com.autowin.studio.dal.entity.Device;
import com.autowin.studio.dal.entity.SystemMetric;
import com.autowin.studio.dal.mapper.AlertRecordMapper;
import com.autowin.studio.dal.mapper.AlertRuleMapper;
import com.autowin.studio.dal.mapper.AlertSilenceMapper;
import com.autowin.studio.dal.mapper.DeviceMapper;
import com.autowin.studio.dal.mapper.SystemMetricMapper;
import com.autowin.studio.websocket.WebSocketSessionManager;
import com.autowin.studio.websocket.message.WsMessage;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRuleMapper alertRuleMapper;
    private final AlertRecordMapper alertRecordMapper;
    private final SystemMetricMapper systemMetricMapper;
    private final DeviceMapper deviceMapper;
    private final WebSocketSessionManager sessionManager;
    private final StringRedisTemplate redisTemplate;
    private final AlertNotifyChannelService notifyChannelService;
    private final AlertSilenceMapper alertSilenceMapper;

    private static final String ALERT_COOLDOWN_PREFIX = "alert:cooldown:";

    public PageResult<AlertRule> listRules(Long orgId, String metricType, Integer enabled,
                                            int page, int pageSize) {
        LambdaQueryWrapper<AlertRule> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(AlertRule::getOrgId, orgId);
        }
        if (metricType != null && !metricType.isEmpty()) {
            wrapper.eq(AlertRule::getMetricType, metricType);
        }
        if (enabled != null) {
            wrapper.eq(AlertRule::getEnabled, enabled);
        }
        wrapper.orderByDesc(AlertRule::getCreatedAt);

        Page<AlertRule> result = alertRuleMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public AlertRule getRuleById(Long id) {
        AlertRule rule = alertRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "告警规则不存在");
        }
        return rule;
    }

    @Transactional
    public AlertRule createRule(AlertRule rule) {
        if (rule.getEnabled() == null) {
            rule.setEnabled(1);
        }
        if (rule.getCooldownSeconds() == null) {
            rule.setCooldownSeconds(300);
        }
        if (rule.getDurationSeconds() == null) {
            rule.setDurationSeconds(60);
        }
        if (rule.getSeverity() == null) {
            rule.setSeverity("warning");
        }
        if (rule.getConditionOperator() == null) {
            rule.setConditionOperator("gt");
        }
        if (rule.getNotifyChannels() == null) {
            rule.setNotifyChannels("websocket");
        }
        alertRuleMapper.insert(rule);
        return rule;
    }

    @Transactional
    public AlertRule updateRule(Long id, AlertRule updates) {
        AlertRule rule = getRuleById(id);
        if (updates.getName() != null) rule.setName(updates.getName());
        if (updates.getDescription() != null) rule.setDescription(updates.getDescription());
        if (updates.getMetricType() != null) rule.setMetricType(updates.getMetricType());
        if (updates.getConditionOperator() != null) rule.setConditionOperator(updates.getConditionOperator());
        if (updates.getThreshold() != null) rule.setThreshold(updates.getThreshold());
        if (updates.getDurationSeconds() != null) rule.setDurationSeconds(updates.getDurationSeconds());
        if (updates.getSeverity() != null) rule.setSeverity(updates.getSeverity());
        if (updates.getNotifyChannels() != null) rule.setNotifyChannels(updates.getNotifyChannels());
        if (updates.getWebhookUrl() != null) rule.setWebhookUrl(updates.getWebhookUrl());
        if (updates.getEnabled() != null) rule.setEnabled(updates.getEnabled());
        if (updates.getCooldownSeconds() != null) rule.setCooldownSeconds(updates.getCooldownSeconds());
        alertRuleMapper.updateById(rule);
        return rule;
    }

    @Transactional
    public void deleteRule(Long id) {
        getRuleById(id);
        alertRuleMapper.deleteById(id);
    }

    public PageResult<AlertRecord> listRecords(Long orgId, String severity, String status,
                                                 Long ruleId, int page, int pageSize) {
        LambdaQueryWrapper<AlertRecord> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(AlertRecord::getOrgId, orgId);
        }
        if (severity != null && !severity.isEmpty()) {
            wrapper.eq(AlertRecord::getSeverity, severity);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(AlertRecord::getStatus, status);
        }
        if (ruleId != null) {
            wrapper.eq(AlertRecord::getRuleId, ruleId);
        }
        wrapper.orderByDesc(AlertRecord::getFiredAt);

        Page<AlertRecord> result = alertRecordMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public AlertRecord acknowledgeAlert(Long id, Long userId) {
        AlertRecord record = alertRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "告警记录不存在");
        }
        record.setStatus("acknowledged");
        record.setAcknowledgedAt(LocalDateTime.now());
        record.setAcknowledgedBy(userId);
        alertRecordMapper.updateById(record);
        return record;
    }

    @Transactional
    public AlertRecord resolveAlert(Long id) {
        AlertRecord record = alertRecordMapper.selectById(id);
        if (record == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "告警记录不存在");
        }
        record.setStatus("resolved");
        record.setResolvedAt(LocalDateTime.now());
        alertRecordMapper.updateById(record);
        return record;
    }

    @Transactional
    public void fireAlert(AlertRule rule, BigDecimal triggerValue, String deviceId, Long userId, String message) {
        String cooldownKey = ALERT_COOLDOWN_PREFIX + rule.getId() + ":" + (deviceId != null ? deviceId : userId);
        if (Boolean.TRUE.equals(redisTemplate.hasKey(cooldownKey))) {
            log.debug("Alert cooldown active: ruleId={}, deviceId={}", rule.getId(), deviceId);
            return;
        }

        if (isSilenced(rule, deviceId)) {
            log.info("Alert silenced: ruleId={}, ruleName={}, deviceId={}", rule.getId(), rule.getName(), deviceId);
            AlertRecord record = new AlertRecord();
            record.setRuleId(rule.getId());
            record.setOrgId(rule.getOrgId());
            record.setRuleName(rule.getName());
            record.setMetricType(rule.getMetricType());
            record.setSeverity(rule.getSeverity());
            record.setTriggerValue(triggerValue);
            record.setThresholdValue(rule.getThreshold());
            record.setDeviceId(deviceId);
            record.setUserId(userId);
            record.setMessage(message);
            record.setStatus("silenced");
            record.setFiredAt(LocalDateTime.now());
            record.setNotifyStatus("silenced");
            alertRecordMapper.insert(record);
            return;
        }

        AlertRecord record = new AlertRecord();
        record.setRuleId(rule.getId());
        record.setOrgId(rule.getOrgId());
        record.setRuleName(rule.getName());
        record.setMetricType(rule.getMetricType());
        record.setSeverity(rule.getSeverity());
        record.setTriggerValue(triggerValue);
        record.setThresholdValue(rule.getThreshold());
        record.setDeviceId(deviceId);
        record.setUserId(userId);
        record.setMessage(message);
        record.setStatus("firing");
        record.setFiredAt(LocalDateTime.now());
        record.setNotifyStatus("pending");
        alertRecordMapper.insert(record);

        redisTemplate.opsForValue().set(cooldownKey, "1", rule.getCooldownSeconds(), TimeUnit.SECONDS);

        sendAlertNotification(rule, record);

        log.info("Alert fired: ruleId={}, ruleName={}, severity={}, triggerValue={}",
                rule.getId(), rule.getName(), rule.getSeverity(), triggerValue);
    }

    private void sendAlertNotification(AlertRule rule, AlertRecord record) {
        String[] channels = rule.getNotifyChannels().split(",");
        String alertTitle = "[AutoWin 告警] " + record.getRuleName();
        String alertContent = String.format("告警级别: %s\n指标类型: %s\n触发值: %s\n阈值: %s\n%s",
                record.getSeverity(), record.getMetricType(),
                record.getTriggerValue(), record.getThresholdValue(),
                record.getMessage() != null ? record.getMessage() : "");

        for (String channel : channels) {
            switch (channel.trim()) {
                case "websocket" -> {
                    WsMessage alertMsg = WsMessage.of("alert.fired",
                            Map.of("alertId", record.getId(),
                                    "ruleName", record.getRuleName(),
                                    "severity", record.getSeverity(),
                                    "message", record.getMessage() != null ? record.getMessage() : "",
                                    "metricType", record.getMetricType()));
                    if (rule.getOrgId() != null) {
                        sessionManager.sendToOrg(rule.getOrgId(), alertMsg);
                    } else {
                        sessionManager.sendToAll(alertMsg);
                    }
                }
                case "webhook" -> {
                    if (rule.getWebhookUrl() != null) {
                        Map<String, Object> payload = Map.of(
                                "alertId", record.getId(),
                                "ruleName", record.getRuleName(),
                                "severity", record.getSeverity(),
                                "metricType", record.getMetricType(),
                                "triggerValue", record.getTriggerValue() != null ? record.getTriggerValue().toString() : "",
                                "threshold", record.getThresholdValue() != null ? record.getThresholdValue().toString() : "",
                                "message", record.getMessage() != null ? record.getMessage() : "",
                                "firedAt", record.getFiredAt() != null ? record.getFiredAt().toString() : ""
                        );
                        notifyChannelService.sendWebhook(rule.getWebhookUrl(), payload);
                    }
                }
                case "email" -> {
                    if (rule.getWebhookUrl() != null && rule.getWebhookUrl().contains("@")) {
                        notifyChannelService.sendEmail(rule.getWebhookUrl(), alertTitle, alertContent);
                    }
                }
                case "dingtalk" -> {
                    if (rule.getWebhookUrl() != null && rule.getWebhookUrl().contains("oapi.dingtalk.com")) {
                        notifyChannelService.sendDingTalk(rule.getWebhookUrl(), alertTitle, alertContent, null);
                    }
                }
                case "wecom" -> {
                    if (rule.getWebhookUrl() != null && rule.getWebhookUrl().contains("qyapi.weixin.qq.com")) {
                        notifyChannelService.sendWeCom(rule.getWebhookUrl(), alertTitle, alertContent);
                    }
                }
                default -> log.debug("Unsupported alert channel: {}", channel.trim());
            }
        }

        record.setNotifyStatus("sent");
        alertRecordMapper.updateById(record);
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void evaluateAlertRules() {
        List<AlertRule> enabledRules = alertRuleMapper.selectList(
                new LambdaQueryWrapper<AlertRule>().eq(AlertRule::getEnabled, 1));

        for (AlertRule rule : enabledRules) {
            try {
                evaluateRule(rule);
            } catch (Exception e) {
                log.error("Error evaluating alert rule: ruleId={}, error={}", rule.getId(), e.getMessage());
            }
        }
    }

    private void evaluateRule(AlertRule rule) {
        switch (rule.getMetricType()) {
            case "device_offline" -> evaluateDeviceOffline(rule);
            case "cpu" -> evaluateDeviceMetric(rule, "cpu");
            case "memory" -> evaluateDeviceMetric(rule, "memory");
            case "disk" -> evaluateDeviceMetric(rule, "disk");
            default -> log.debug("Unsupported metric type: {}", rule.getMetricType());
        }
    }

    private void evaluateDeviceOffline(AlertRule rule) {
        LocalDateTime threshold = LocalDateTime.now().minusSeconds(rule.getDurationSeconds());
        List<Device> offlineDevices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getStatus, "online")
                        .lt(Device::getLastHeartbeatAt, threshold));

        for (Device device : offlineDevices) {
            fireAlert(rule, BigDecimal.ONE, device.getDeviceId(), device.getUserId(),
                    "设备 " + device.getDeviceName() + " 已离线超过 " + rule.getDurationSeconds() + " 秒");
        }
    }

    private void evaluateDeviceMetric(AlertRule rule, String metricType) {
        List<Device> onlineDevices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>().eq(Device::getStatus, "online"));

        for (Device device : onlineDevices) {
            BigDecimal value = null;
            String message = null;

            switch (metricType) {
                case "cpu" -> {
                    value = device.getCpuUsage();
                    message = "设备 " + device.getDeviceName() + " CPU使用率 " + value + "% 超过阈值 " + rule.getThreshold() + "%";
                }
                case "memory" -> {
                    if (device.getMemoryTotal() != null && device.getMemoryUsed() != null && device.getMemoryTotal() > 0) {
                        value = BigDecimal.valueOf(device.getMemoryUsed() * 100.0 / device.getMemoryTotal());
                        message = "设备 " + device.getDeviceName() + " 内存使用率 " + String.format("%.1f", value) + "% 超过阈值 " + rule.getThreshold() + "%";
                    }
                }
                case "disk" -> {
                    if (device.getDiskTotal() != null && device.getDiskUsed() != null && device.getDiskTotal() > 0) {
                        value = BigDecimal.valueOf(device.getDiskUsed() * 100.0 / device.getDiskTotal());
                        message = "设备 " + device.getDeviceName() + " 磁盘使用率 " + String.format("%.1f", value) + "% 超过阈值 " + rule.getThreshold() + "%";
                    }
                }
            }

            if (value != null && evaluateCondition(value, rule.getThreshold(), rule.getConditionOperator())) {
                fireAlert(rule, value, device.getDeviceId(), device.getUserId(), message);
            }
        }
    }

    private boolean evaluateCondition(BigDecimal value, BigDecimal threshold, String operator) {
        return switch (operator) {
            case "gt" -> value.compareTo(threshold) > 0;
            case "gte" -> value.compareTo(threshold) >= 0;
            case "lt" -> value.compareTo(threshold) < 0;
            case "lte" -> value.compareTo(threshold) <= 0;
            case "eq" -> value.compareTo(threshold) == 0;
            case "neq" -> value.compareTo(threshold) != 0;
            default -> false;
        };
    }

    @Transactional
    public void recordMetric(String metricName, BigDecimal value, String tags, String source) {
        SystemMetric metric = new SystemMetric();
        metric.setMetricName(metricName);
        metric.setMetricValue(value);
        metric.setTags(tags);
        metric.setSource(source);
        metric.setCollectedAt(LocalDateTime.now());
        systemMetricMapper.insert(metric);
    }

    public List<SystemMetric> getMetrics(String metricName, String source, int limit) {
        LambdaQueryWrapper<SystemMetric> wrapper = new LambdaQueryWrapper<>();
        if (metricName != null && !metricName.isEmpty()) {
            wrapper.eq(SystemMetric::getMetricName, metricName);
        }
        if (source != null && !source.isEmpty()) {
            wrapper.eq(SystemMetric::getSource, source);
        }
        wrapper.orderByDesc(SystemMetric::getCollectedAt);
        wrapper.last("LIMIT " + Math.min(limit, 1000));
        return systemMetricMapper.selectList(wrapper);
    }

    public Map<String, Object> getAlertStats(Long orgId) {
        LambdaQueryWrapper<AlertRecord> baseWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) baseWrapper.eq(AlertRecord::getOrgId, orgId);

        Long total = alertRecordMapper.selectCount(baseWrapper);

        LambdaQueryWrapper<AlertRecord> firingWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) firingWrapper.eq(AlertRecord::getOrgId, orgId);
        firingWrapper.eq(AlertRecord::getStatus, "firing");
        Long firing = alertRecordMapper.selectCount(firingWrapper);

        LambdaQueryWrapper<AlertRecord> criticalWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) criticalWrapper.eq(AlertRecord::getOrgId, orgId);
        criticalWrapper.eq(AlertRecord::getSeverity, "critical").eq(AlertRecord::getStatus, "firing");
        Long critical = alertRecordMapper.selectCount(criticalWrapper);

        return Map.of("total", total, "firing", firing, "critical", critical);
    }

    private boolean isSilenced(AlertRule rule, String deviceId) {
        LocalDateTime now = LocalDateTime.now();
        List<AlertSilence> silences = alertSilenceMapper.selectList(
                new LambdaQueryWrapper<AlertSilence>()
                        .eq(AlertSilence::getStatus, "active")
                        .le(AlertSilence::getStartsAt, now)
                        .ge(AlertSilence::getEndsAt, now));

        for (AlertSilence silence : silences) {
            if (silence.getOrgId() != null && !silence.getOrgId().equals(rule.getOrgId())) {
                continue;
            }
            if (silence.getRuleId() != null && !silence.getRuleId().equals(rule.getId())) {
                continue;
            }
            if (silence.getMetricType() != null && !silence.getMetricType().equals(rule.getMetricType())) {
                continue;
            }
            if (silence.getSeverity() != null && !silence.getSeverity().equals(rule.getSeverity())) {
                continue;
            }
            if (silence.getDeviceId() != null && !silence.getDeviceId().equals(deviceId)) {
                continue;
            }
            return true;
        }
        return false;
    }

    public PageResult<AlertSilence> listSilences(Long orgId, String status, int page, int pageSize) {
        LambdaQueryWrapper<AlertSilence> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) wrapper.eq(AlertSilence::getOrgId, orgId);
        if (status != null && !status.isEmpty()) wrapper.eq(AlertSilence::getStatus, status);
        wrapper.orderByDesc(AlertSilence::getCreatedAt);
        Page<AlertSilence> result = alertSilenceMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public AlertSilence createSilence(AlertSilence silence) {
        silence.setStatus("active");
        if (silence.getStartsAt() == null) silence.setStartsAt(LocalDateTime.now());
        try {
            silence.setCreatedBy(com.autowin.studio.security.context.TenantContext.getUserId());
        } catch (Exception e) {
            silence.setCreatedBy(0L);
        }
        alertSilenceMapper.insert(silence);
        log.info("Alert silence created: name={}, starts={}, ends={}", silence.getName(), silence.getStartsAt(), silence.getEndsAt());
        return silence;
    }

    @Transactional
    public AlertSilence cancelSilence(Long id) {
        AlertSilence silence = alertSilenceMapper.selectById(id);
        if (silence == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "静默规则不存在");
        }
        silence.setStatus("cancelled");
        alertSilenceMapper.updateById(silence);
        log.info("Alert silence cancelled: id={}, name={}", id, silence.getName());
        return silence;
    }

    @Scheduled(fixedRate = 300000)
    @Transactional
    public void expireSilences() {
        LocalDateTime now = LocalDateTime.now();
        List<AlertSilence> expired = alertSilenceMapper.selectList(
                new LambdaQueryWrapper<AlertSilence>()
                        .eq(AlertSilence::getStatus, "active")
                        .lt(AlertSilence::getEndsAt, now));
        for (AlertSilence silence : expired) {
            silence.setStatus("expired");
            alertSilenceMapper.updateById(silence);
            log.debug("Alert silence expired: id={}, name={}", silence.getId(), silence.getName());
        }
    }
}
