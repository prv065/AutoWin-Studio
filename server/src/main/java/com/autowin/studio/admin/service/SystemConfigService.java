package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.SystemConfig;
import com.autowin.studio.dal.mapper.SystemConfigMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigMapper systemConfigMapper;
    private final StringRedisTemplate redisTemplate;

    private static final String CONFIG_CACHE_PREFIX = "config:";

    public List<SystemConfig> listConfigs(String category, Boolean isPublic) {
        LambdaQueryWrapper<SystemConfig> wrapper = new LambdaQueryWrapper<>();
        if (category != null && !category.isEmpty()) {
            wrapper.eq(SystemConfig::getCategory, category);
        }
        if (isPublic != null) {
            wrapper.eq(SystemConfig::getIsPublic, isPublic ? 1 : 0);
        }
        wrapper.orderByAsc(SystemConfig::getCategory, SystemConfig::getConfigKey);
        return systemConfigMapper.selectList(wrapper);
    }

    public List<SystemConfig> getPublicConfigs() {
        return systemConfigMapper.selectList(
                new LambdaQueryWrapper<SystemConfig>()
                        .eq(SystemConfig::getIsPublic, 1)
                        .orderByAsc(SystemConfig::getCategory, SystemConfig::getConfigKey));
    }

    public SystemConfig getConfigByKey(String key) {
        String cacheKey = CONFIG_CACHE_PREFIX + key;
        String cachedValue = redisTemplate.opsForValue().get(cacheKey);
        if (cachedValue != null) {
            SystemConfig config = new SystemConfig();
            config.setConfigKey(key);
            config.setConfigValue(cachedValue);
            return config;
        }

        SystemConfig config = systemConfigMapper.selectOne(
                new LambdaQueryWrapper<SystemConfig>().eq(SystemConfig::getConfigKey, key));
        if (config == null) {
            return null;
        }

        redisTemplate.opsForValue().set(cacheKey, config.getConfigValue());
        return config;
    }

    public String getConfigValue(String key, String defaultValue) {
        SystemConfig config = getConfigByKey(key);
        return config != null ? config.getConfigValue() : defaultValue;
    }

    public int getConfigValueAsInt(String key, int defaultValue) {
        String value = getConfigValue(key, null);
        if (value != null) {
            try {
                return Integer.parseInt(value);
            } catch (NumberFormatException e) {
                return defaultValue;
            }
        }
        return defaultValue;
    }

    @Transactional
    public SystemConfig createConfig(SystemConfig config) {
        SystemConfig existing = systemConfigMapper.selectOne(
                new LambdaQueryWrapper<SystemConfig>().eq(SystemConfig::getConfigKey, config.getConfigKey()));
        if (existing != null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "配置键已存在: " + config.getConfigKey());
        }
        if (config.getIsPublic() == null) config.setIsPublic(0);
        if (config.getIsReadonly() == null) config.setIsReadonly(0);
        if (config.getValueType() == null) config.setValueType("string");
        if (config.getCategory() == null) config.setCategory("general");
        systemConfigMapper.insert(config);

        redisTemplate.opsForValue().set(CONFIG_CACHE_PREFIX + config.getConfigKey(), config.getConfigValue());

        return config;
    }

    @Transactional
    public SystemConfig updateConfig(String key, String value, Long updatedBy) {
        SystemConfig config = systemConfigMapper.selectOne(
                new LambdaQueryWrapper<SystemConfig>().eq(SystemConfig::getConfigKey, key));
        if (config == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "配置不存在: " + key);
        }
        if (config.getIsReadonly() != null && config.getIsReadonly() == 1) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "只读配置不可修改: " + key);
        }
        config.setConfigValue(value);
        config.setUpdatedBy(updatedBy);
        systemConfigMapper.updateById(config);

        redisTemplate.opsForValue().set(CONFIG_CACHE_PREFIX + key, value);

        log.info("System config updated: key={}, updatedBy={}", key, updatedBy);
        return config;
    }

    @Transactional
    public void deleteConfig(String key) {
        SystemConfig config = systemConfigMapper.selectOne(
                new LambdaQueryWrapper<SystemConfig>().eq(SystemConfig::getConfigKey, key));
        if (config == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "配置不存在: " + key);
        }
        systemConfigMapper.deleteById(config.getId());
        redisTemplate.delete(CONFIG_CACHE_PREFIX + key);
    }

    public Map<String, String> getConfigsAsMap(String category) {
        List<SystemConfig> configs = listConfigs(category, null);
        return configs.stream()
                .collect(Collectors.toMap(SystemConfig::getConfigKey, SystemConfig::getConfigValue));
    }

    @Transactional
    public void upsertConfig(String key, String value, String valueType, String description, int isReadonly) {
        SystemConfig existing = systemConfigMapper.selectOne(
                new LambdaQueryWrapper<SystemConfig>().eq(SystemConfig::getConfigKey, key));
        if (existing != null) {
            existing.setConfigValue(value);
            systemConfigMapper.updateById(existing);
        } else {
            SystemConfig config = new SystemConfig();
            config.setConfigKey(key);
            config.setConfigValue(value);
            config.setValueType(valueType != null ? valueType : "string");
            config.setDescription(description);
            config.setIsReadonly(isReadonly);
            config.setIsPublic(0);
            config.setCategory("system");
            systemConfigMapper.insert(config);
        }
        redisTemplate.opsForValue().set(CONFIG_CACHE_PREFIX + key, value);
    }
}
