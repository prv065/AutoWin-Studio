package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.*;
import com.autowin.studio.dal.mapper.*;
import com.autowin.studio.security.context.TenantContext;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PluginService {

    private final PluginMapper pluginMapper;
    private final PluginRouteMapper pluginRouteMapper;
    private final PluginToolMapper pluginToolMapper;
    private final PluginWebhookMapper pluginWebhookMapper;
    private final PluginAuditLogMapper pluginAuditLogMapper;
    private final ObjectMapper objectMapper;

    public PageResult<Plugin> listPlugins(String status, String category, int page, int pageSize) {
        LambdaQueryWrapper<Plugin> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Plugin::getStatus, status);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Plugin::getCategory, category);
        }
        wrapper.orderByDesc(Plugin::getCreatedAt);

        Page<Plugin> result = pluginMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public Plugin getPluginById(Long id) {
        Plugin plugin = pluginMapper.selectById(id);
        if (plugin == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "插件不存在");
        }
        return plugin;
    }

    public Plugin getPluginByPluginId(String pluginId) {
        return pluginMapper.selectOne(
                new LambdaQueryWrapper<Plugin>().eq(Plugin::getPluginId, pluginId));
    }

    @Transactional
    public Plugin installPlugin(String manifestJson) {
        try {
            JsonNode manifest = objectMapper.readTree(manifestJson);

            String pluginId = manifest.path("id").asText();
            if (pluginId == null || pluginId.isEmpty()) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "插件 manifest 缺少 id 字段");
            }

            Plugin existing = getPluginByPluginId(pluginId);
            if (existing != null) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "插件已安装: " + pluginId);
            }

            Plugin plugin = new Plugin();
            plugin.setPluginId(pluginId);
            plugin.setName(manifest.path("name").asText());
            plugin.setVersion(manifest.path("version").asText("1.0.0"));
            plugin.setDescription(manifest.path("description").asText());
            plugin.setAuthor(manifest.path("author").asText());
            plugin.setEntry(manifest.path("entry").asText("index.js"));
            plugin.setIcon(manifest.path("icon").asText());
            plugin.setPermissions(manifest.path("permissions").toString());
            plugin.setMinAppVersion(manifest.path("minAppVersion").asText());
            plugin.setCategory(manifest.path("category").asText());
            plugin.setStatus("installed");
            plugin.setInstalledAt(LocalDateTime.now());
            plugin.setConfig("{}");
            plugin.setStorageData("{}");

            pluginMapper.insert(plugin);

            logAudit(pluginId, "install", "安装插件 " + plugin.getName() + " v" + plugin.getVersion());
            log.info("Plugin installed: id={}, name={}", pluginId, plugin.getName());

            return plugin;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "无效的 manifest JSON: " + e.getMessage());
        }
    }

    @Transactional
    public Plugin enablePlugin(Long id) {
        Plugin plugin = getPluginById(id);
        if ("enabled".equals(plugin.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "插件已启用");
        }

        plugin.setStatus("enabled");
        plugin.setEnabledAt(LocalDateTime.now());
        pluginMapper.updateById(plugin);

        logAudit(plugin.getPluginId(), "enable", "启用插件 " + plugin.getName());
        log.info("Plugin enabled: id={}, name={}", plugin.getPluginId(), plugin.getName());

        return plugin;
    }

    @Transactional
    public Plugin disablePlugin(Long id) {
        Plugin plugin = getPluginById(id);
        if ("disabled".equals(plugin.getStatus()) || "installed".equals(plugin.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "插件已禁用");
        }

        plugin.setStatus("disabled");
        pluginMapper.updateById(plugin);

        pluginRouteMapper.delete(new LambdaQueryWrapper<PluginRoute>()
                .eq(PluginRoute::getPluginId, plugin.getPluginId()));
        pluginToolMapper.delete(new LambdaQueryWrapper<PluginTool>()
                .eq(PluginTool::getPluginId, plugin.getPluginId()));
        pluginWebhookMapper.delete(new LambdaQueryWrapper<PluginWebhook>()
                .eq(PluginWebhook::getPluginId, plugin.getPluginId()));

        logAudit(plugin.getPluginId(), "disable", "禁用插件 " + plugin.getName());
        log.info("Plugin disabled: id={}, name={}", plugin.getPluginId(), plugin.getName());

        return plugin;
    }

    @Transactional
    public void uninstallPlugin(Long id) {
        Plugin plugin = getPluginById(id);

        pluginRouteMapper.delete(new LambdaQueryWrapper<PluginRoute>()
                .eq(PluginRoute::getPluginId, plugin.getPluginId()));
        pluginToolMapper.delete(new LambdaQueryWrapper<PluginTool>()
                .eq(PluginTool::getPluginId, plugin.getPluginId()));
        pluginWebhookMapper.delete(new LambdaQueryWrapper<PluginWebhook>()
                .eq(PluginWebhook::getPluginId, plugin.getPluginId()));

        logAudit(plugin.getPluginId(), "uninstall", "卸载插件 " + plugin.getName());

        pluginMapper.deleteById(id);
        log.info("Plugin uninstalled: id={}, name={}", plugin.getPluginId(), plugin.getName());
    }

    @Transactional
    public Plugin upgradePlugin(Long id, String manifestJson) {
        Plugin plugin = getPluginById(id);
        String oldVersion = plugin.getVersion();

        try {
            JsonNode manifest = objectMapper.readTree(manifestJson);
            String newVersion = manifest.path("version").asText();

            plugin.setVersion(newVersion);
            plugin.setName(manifest.path("name").asText(plugin.getName()));
            plugin.setDescription(manifest.path("description").asText(plugin.getDescription()));
            plugin.setAuthor(manifest.path("author").asText(plugin.getAuthor()));
            plugin.setEntry(manifest.path("entry").asText(plugin.getEntry()));
            plugin.setIcon(manifest.path("icon").asText(plugin.getIcon()));
            plugin.setPermissions(manifest.path("permissions").toString());
            plugin.setMinAppVersion(manifest.path("minAppVersion").asText(plugin.getMinAppVersion()));
            plugin.setCategory(manifest.path("category").asText(plugin.getCategory()));

            pluginMapper.updateById(plugin);

            logAudit(plugin.getPluginId(), "upgrade",
                    "升级插件 " + plugin.getName() + " 从 v" + oldVersion + " 到 v" + newVersion);
            log.info("Plugin upgraded: id={}, {} -> {}", plugin.getPluginId(), oldVersion, newVersion);

            return plugin;
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "无效的 manifest JSON: " + e.getMessage());
        }
    }

    @Transactional
    public PluginRoute registerRoute(String pluginId, String path, String method, String handler,
                                      boolean authRequired, int rateLimit) {
        PluginRoute route = new PluginRoute();
        route.setPluginId(pluginId);
        route.setRoutePath(path);
        route.setRouteMethod(method);
        route.setHandler(handler);
        route.setAuthRequired(authRequired ? 1 : 0);
        route.setRateLimit(rateLimit);
        pluginRouteMapper.insert(route);
        return route;
    }

    @Transactional
    public PluginTool registerTool(String pluginId, String toolId, String toolName,
                                    String toolIcon, String category, int order, String handler) {
        PluginTool tool = new PluginTool();
        tool.setPluginId(pluginId);
        tool.setToolId(toolId);
        tool.setToolName(toolName);
        tool.setToolIcon(toolIcon);
        tool.setToolCategory(category);
        tool.setToolOrder(order);
        tool.setHandler(handler);
        pluginToolMapper.insert(tool);
        return tool;
    }

    @Transactional
    public PluginWebhook registerWebhook(String pluginId, String eventName, String handler) {
        PluginWebhook webhook = new PluginWebhook();
        webhook.setPluginId(pluginId);
        webhook.setEventName(eventName);
        webhook.setHandler(handler);
        pluginWebhookMapper.insert(webhook);
        return webhook;
    }

    public List<PluginRoute> getPluginRoutes(String pluginId) {
        return pluginRouteMapper.selectList(
                new LambdaQueryWrapper<PluginRoute>().eq(PluginRoute::getPluginId, pluginId));
    }

    public List<PluginTool> getPluginTools(String pluginId) {
        return pluginToolMapper.selectList(
                new LambdaQueryWrapper<PluginTool>().eq(PluginTool::getPluginId, pluginId));
    }

    public List<PluginTool> getEnabledTools() {
        return pluginToolMapper.selectList(
                new LambdaQueryWrapper<PluginTool>()
                        .inSql(PluginTool::getPluginId,
                                "SELECT plugin_id FROM plugins WHERE status='enabled'")
                        .orderByAsc(PluginTool::getToolOrder));
    }

    public List<PluginWebhook> getPluginWebhooks(String pluginId) {
        return pluginWebhookMapper.selectList(
                new LambdaQueryWrapper<PluginWebhook>().eq(PluginWebhook::getPluginId, pluginId));
    }

    public List<PluginWebhook> getWebhooksByEvent(String eventName) {
        return pluginWebhookMapper.selectList(
                new LambdaQueryWrapper<PluginWebhook>()
                        .eq(PluginWebhook::getEventName, eventName)
                        .inSql(PluginWebhook::getPluginId,
                                "SELECT plugin_id FROM plugins WHERE status='enabled'"));
    }

    @Transactional
    public Plugin updatePluginConfig(Long id, String configJson) {
        Plugin plugin = getPluginById(id);
        plugin.setConfig(configJson);
        pluginMapper.updateById(plugin);

        logAudit(plugin.getPluginId(), "update_config", "更新插件配置");
        return plugin;
    }

    @Transactional
    public Plugin updatePluginStorage(Long id, String storageJson) {
        Plugin plugin = getPluginById(id);
        plugin.setStorageData(storageJson);
        pluginMapper.updateById(plugin);
        return plugin;
    }

    public String getPluginStorage(Long id) {
        Plugin plugin = getPluginById(id);
        return plugin.getStorageData();
    }

    public Map<String, Object> getPluginStats() {
        Long total = pluginMapper.selectCount(new LambdaQueryWrapper<>());
        Long enabled = pluginMapper.selectCount(
                new LambdaQueryWrapper<Plugin>().eq(Plugin::getStatus, "enabled"));
        Long disabled = pluginMapper.selectCount(
                new LambdaQueryWrapper<Plugin>().eq(Plugin::getStatus, "disabled"));
        Long installed = pluginMapper.selectCount(
                new LambdaQueryWrapper<Plugin>().eq(Plugin::getStatus, "installed"));

        return Map.of("total", total, "enabled", enabled, "disabled", disabled, "installed", installed);
    }

    private void logAudit(String pluginId, String action, String detail) {
        PluginAuditLog auditLog = new PluginAuditLog();
        auditLog.setPluginId(pluginId);
        auditLog.setAction(action);
        auditLog.setDetail(detail);
        try {
            auditLog.setOperatorId(TenantContext.getUserId());
        } catch (Exception e) {
            auditLog.setOperatorId(0L);
        }
        pluginAuditLogMapper.insert(auditLog);
    }
}
