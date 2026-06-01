package com.autowin.studio.admin.service;

import com.autowin.studio.dal.mapper.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.OperatingSystemMXBean;
import java.lang.management.ThreadMXBean;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemMonitorService {

    private final UserMapper userMapper;
    private final DeviceMapper deviceMapper;
    private final OrganizationMapper organizationMapper;
    private final AlertRuleMapper alertRuleMapper;
    private final AlertRecordMapper alertRecordMapper;
    private final StringRedisTemplate redisTemplate;

    public Map<String, Object> getSystemHealth() {
        Map<String, Object> health = new LinkedHashMap<>();

        health.put("status", "UP");
        health.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));

        health.put("jvm", getJvmMetrics());
        health.put("os", getOsMetrics());
        health.put("services", getServiceStatus());
        health.put("database", getDatabaseStatus());
        health.put("redis", getRedisStatus());

        return health;
    }

    public Map<String, Object> getJvmMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();

        Runtime runtime = Runtime.getRuntime();
        MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
        ThreadMXBean threadBean = ManagementFactory.getThreadMXBean();

        long heapUsed = memoryBean.getHeapMemoryUsage().getUsed();
        long heapMax = memoryBean.getHeapMemoryUsage().getMax();
        long heapCommitted = memoryBean.getHeapMemoryUsage().getCommitted();

        metrics.put("heapUsedMB", heapUsed / (1024 * 1024));
        metrics.put("heapMaxMB", heapMax / (1024 * 1024));
        metrics.put("heapCommittedMB", heapCommitted / (1024 * 1024));
        metrics.put("heapUsagePercent", heapMax > 0 ? String.format("%.1f", heapUsed * 100.0 / heapMax) : "N/A");
        metrics.put("nonHeapUsedMB", memoryBean.getNonHeapMemoryUsage().getUsed() / (1024 * 1024));

        metrics.put("threadCount", threadBean.getThreadCount());
        metrics.put("daemonThreadCount", threadBean.getDaemonThreadCount());
        metrics.put("peakThreadCount", threadBean.getPeakThreadCount());

        metrics.put("availableProcessors", runtime.availableProcessors());
        metrics.put("uptimeSeconds", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);
        metrics.put("startTime", ManagementFactory.getRuntimeMXBean().getStartTime());

        return metrics;
    }

    public Map<String, Object> getOsMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        OperatingSystemMXBean osBean = ManagementFactory.getOperatingSystemMXBean();

        metrics.put("name", osBean.getName());
        metrics.put("version", osBean.getVersion());
        metrics.put("arch", osBean.getArch());
        metrics.put("availableProcessors", osBean.getAvailableProcessors());
        metrics.put("systemLoadAverage", osBean.getSystemLoadAverage());

        if (osBean instanceof com.sun.management.OperatingSystemMXBean sunOsBean) {
            metrics.put("cpuProcessLoad", String.format("%.1f%%", sunOsBean.getProcessCpuLoad() * 100));
            metrics.put("cpuSystemLoad", String.format("%.1f%%", sunOsBean.getCpuLoad() * 100));
            metrics.put("totalPhysicalMemoryMB", sunOsBean.getTotalMemorySize() / (1024 * 1024));
            metrics.put("freePhysicalMemoryMB", sunOsBean.getFreeMemorySize() / (1024 * 1024));
            metrics.put("memoryUsagePercent", String.format("%.1f%%",
                    (1.0 - (double) sunOsBean.getFreeMemorySize() / sunOsBean.getTotalMemorySize()) * 100));
        }

        return metrics;
    }

    private Map<String, Object> getServiceStatus() {
        Map<String, Object> services = new LinkedHashMap<>();

        services.put("workbench", Map.of("port", 8680, "status", "running"));
        services.put("admin", Map.of("port", 8681, "status", "running"));
        services.put("client", Map.of("port", 8080, "status", "running"));
        services.put("paas", Map.of("port", 8081, "status", "running"));

        return services;
    }

    private Map<String, Object> getDatabaseStatus() {
        Map<String, Object> db = new LinkedHashMap<>();
        try {
            long userCount = userMapper.selectCount(null);
            long deviceCount = deviceMapper.selectCount(null);
            long orgCount = organizationMapper.selectCount(null);
            db.put("status", "UP");
            db.put("userCount", userCount);
            db.put("deviceCount", deviceCount);
            db.put("orgCount", orgCount);
        } catch (Exception e) {
            db.put("status", "DOWN");
            db.put("error", e.getMessage());
        }
        return db;
    }

    private Map<String, Object> getRedisStatus() {
        Map<String, Object> redis = new LinkedHashMap<>();
        try {
            String pong = redisTemplate.getConnectionFactory().getConnection().ping();
            redis.put("status", "UP".equals(pong) || pong.contains("PONG") ? "UP" : "DOWN");
            redis.put("response", pong);
        } catch (Exception e) {
            redis.put("status", "DOWN");
            redis.put("error", e.getMessage());
        }
        return redis;
    }

    @Scheduled(fixedRate = 60000)
    public void collectSystemMetrics() {
        try {
            Runtime runtime = Runtime.getRuntime();
            long heapUsed = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage().getUsed();
            long heapMax = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage().getMax();

            String jvmMetrics = String.format("jvm.heap.used=%d,jvm.heap.max=%d,jvm.heap.usage=%.2f",
                    heapUsed / (1024 * 1024), heapMax / (1024 * 1024),
                    heapMax > 0 ? (double) heapUsed / heapMax * 100 : 0);

            log.debug("System metrics: {}", jvmMetrics);
        } catch (Exception e) {
            log.error("Error collecting system metrics: {}", e.getMessage());
        }
    }
}
