package com.autowin.studio.admin.service;

import com.autowin.studio.dal.mapper.*;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.autowin.studio.dal.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserMapper userMapper;
    private final DeviceMapper deviceMapper;
    private final OrganizationMapper organizationMapper;
    private final LoginLogMapper loginLogMapper;
    private final LicenseMapper licenseMapper;

    private final StringRedisTemplate redisTemplate;

    public Map<String, Object> getOverview(Long orgId) {
        Map<String, Object> overview = new LinkedHashMap<>();

        Long totalUsers = userMapper.selectCount(
                new LambdaQueryWrapper<User>()
                        .eq(orgId != null, User::getOrgId, orgId)
                        .eq(User::getStatus, 1));
        overview.put("totalUsers", totalUsers);

        Long totalDevices = deviceMapper.selectCount(
                new LambdaQueryWrapper<Device>()
                        .eq(orgId != null, Device::getOrgId, orgId));
        overview.put("totalDevices", totalDevices);

        Long onlineDevices = deviceMapper.selectCount(
                new LambdaQueryWrapper<Device>()
                        .eq(orgId != null, Device::getOrgId, orgId)
                        .eq(Device::getStatus, "online"));
        overview.put("onlineDevices", onlineDevices);

        Long totalOrgs = organizationMapper.selectCount(
                new LambdaQueryWrapper<Organization>()
                        .eq(Organization::getStatus, 1));
        overview.put("totalOrganizations", totalOrgs);

        Set<String> keys = redisTemplate.keys("token:access:*");
        overview.put("onlineUsers", keys != null ? keys.size() : 0);

        Long activeLicenses = licenseMapper.selectCount(
                new LambdaQueryWrapper<License>().eq(License::getStatus, "active"));
        overview.put("activeLicenses", activeLicenses);

        return overview;
    }

    public List<Map<String, Object>> getLoginTrend(Long orgId, int days) {
        List<Map<String, Object>> trend = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (int i = days - 1; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end = date.plusDays(1).atStartOfDay();

            Long successCount = loginLogMapper.selectCount(
                    new LambdaQueryWrapper<LoginLog>()
                            .eq(orgId != null, LoginLog::getOrgId, orgId)
                            .eq(LoginLog::getLoginResult, "success")
                            .ge(LoginLog::getLoginTime, start)
                            .lt(LoginLog::getLoginTime, end));

            Long failCount = loginLogMapper.selectCount(
                    new LambdaQueryWrapper<LoginLog>()
                            .eq(orgId != null, LoginLog::getOrgId, orgId)
                            .ne(LoginLog::getLoginResult, "success")
                            .ge(LoginLog::getLoginTime, start)
                            .lt(LoginLog::getLoginTime, end));

            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", date.toString());
            point.put("success", successCount);
            point.put("failed", failCount);
            trend.add(point);
        }

        return trend;
    }

    public List<Map<String, Object>> getDeviceDistribution(Long orgId) {
        List<Map<String, Object>> distribution = new ArrayList<>();

        List<Device> devices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(orgId != null, Device::getOrgId, orgId)
                        .select(Device::getPlatform));

        Map<String, Long> platformCount = devices.stream()
                .filter(d -> d.getPlatform() != null)
                .collect(Collectors.groupingBy(Device::getPlatform, Collectors.counting()));

        platformCount.forEach((platform, count) -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("platform", platform);
            item.put("count", count);
            distribution.add(item);
        });

        return distribution;
    }

    public List<Map<String, Object>> getRecentLogins(Long orgId, int limit) {
        List<LoginLog> logs = loginLogMapper.selectList(
                new LambdaQueryWrapper<LoginLog>()
                        .eq(orgId != null, LoginLog::getOrgId, orgId)
                        .orderByDesc(LoginLog::getLoginTime)
                        .last("LIMIT " + limit));

        return logs.stream().map(log -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("username", log.getUsername());
            item.put("displayName", log.getDisplayName());
            item.put("loginTime", log.getLoginTime());
            item.put("ipAddress", log.getIpAddress());
            item.put("loginResult", log.getLoginResult());
            item.put("deviceName", log.getDeviceName());
            return item;
        }).collect(Collectors.toList());
    }
}
