package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.ProxyRoute;
import com.autowin.studio.dal.mapper.ProxyRouteMapper;
import com.autowin.studio.security.context.TenantContext;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProxyRouteService {

    private final ProxyRouteMapper proxyRouteMapper;

    public List<ProxyRoute> listRoutes(Boolean enabled) {
        LambdaQueryWrapper<ProxyRoute> wrapper = new LambdaQueryWrapper<>();
        if (enabled != null) {
            wrapper.eq(ProxyRoute::getEnabled, enabled ? 1 : 0);
        }
        wrapper.orderByAsc(ProxyRoute::getMatchPattern);
        return proxyRouteMapper.selectList(wrapper);
    }

    public ProxyRoute getRouteById(Long id) {
        ProxyRoute route = proxyRouteMapper.selectById(id);
        if (route == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "代理路由不存在");
        }
        return route;
    }

    @Transactional
    public ProxyRoute createRoute(ProxyRoute route) {
        if (route.getStripPrefix() == null) route.setStripPrefix(1);
        if (route.getAuthMode() == null) route.setAuthMode("passthrough");
        if (route.getTimeoutSeconds() == null) route.setTimeoutSeconds(30);
        if (route.getRetryCount() == null) route.setRetryCount(0);
        if (route.getEnabled() == null) route.setEnabled(1);
        try {
            route.setCreatedBy(TenantContext.getUserId());
        } catch (Exception e) {
            route.setCreatedBy(0L);
        }
        proxyRouteMapper.insert(route);
        log.info("Proxy route created: name={}, pattern={}", route.getName(), route.getMatchPattern());
        return route;
    }

    @Transactional
    public ProxyRoute updateRoute(Long id, ProxyRoute updates) {
        ProxyRoute route = getRouteById(id);
        if (updates.getName() != null) route.setName(updates.getName());
        if (updates.getMatchPattern() != null) route.setMatchPattern(updates.getMatchPattern());
        if (updates.getTargetUrl() != null) route.setTargetUrl(updates.getTargetUrl());
        if (updates.getStripPrefix() != null) route.setStripPrefix(updates.getStripPrefix());
        if (updates.getAuthMode() != null) route.setAuthMode(updates.getAuthMode());
        if (updates.getExtraHeaders() != null) route.setExtraHeaders(updates.getExtraHeaders());
        if (updates.getTimeoutSeconds() != null) route.setTimeoutSeconds(updates.getTimeoutSeconds());
        if (updates.getRetryCount() != null) route.setRetryCount(updates.getRetryCount());
        if (updates.getEnabled() != null) route.setEnabled(updates.getEnabled());
        proxyRouteMapper.updateById(route);
        log.info("Proxy route updated: id={}", id);
        return route;
    }

    @Transactional
    public void deleteRoute(Long id) {
        getRouteById(id);
        proxyRouteMapper.deleteById(id);
        log.info("Proxy route deleted: id={}", id);
    }

    public ProxyRoute findMatchingRoute(String requestPath) {
        List<ProxyRoute> enabledRoutes = proxyRouteMapper.selectList(
                new LambdaQueryWrapper<ProxyRoute>().eq(ProxyRoute::getEnabled, 1));

        for (ProxyRoute route : enabledRoutes) {
            String pattern = route.getMatchPattern();
            if (pattern.endsWith("/*")) {
                String prefix = pattern.substring(0, pattern.length() - 2);
                if (requestPath.startsWith(prefix)) {
                    return route;
                }
            } else if (requestPath.equals(pattern)) {
                return route;
            }
        }
        return null;
    }
}
