package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.DeviceService;
import com.autowin.studio.admin.service.DeviceSessionService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.Device;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;
    private final DeviceSessionService deviceSessionService;

    @GetMapping("/admin/devices")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<PageResult<Device>> listDevices(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(deviceService.listDevices(orgId, userId, platform, status, keyword, page, pageSize));
    }

    @GetMapping("/admin/devices/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<Device> getDevice(@PathVariable Long id) {
        return R.ok(deviceService.getDeviceById(id));
    }

    @DeleteMapping("/admin/devices/{id}/unbind")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "device_unbind", module = "device", targetType = "device")
    public R<Void> unbindDevice(@PathVariable Long id) {
        deviceService.unbindDevice(id);
        return R.ok();
    }

    @PostMapping("/admin/devices/{id}/kick")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "device_kick", module = "device", targetType = "device")
    public R<Void> kickDevice(@PathVariable Long id) {
        deviceSessionService.forceKickDevice(id);
        return R.ok();
    }

    @PostMapping("/admin/users/{userId}/kick-all")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "user_kick_all_devices", module = "device", targetType = "user")
    public R<Void> kickAllUserDevices(@PathVariable Long userId) {
        deviceSessionService.forceKickUserAllDevices(userId);
        return R.ok();
    }

    @GetMapping("/admin/devices/stats")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<Map<String, Object>> getDeviceStats(
            @RequestParam(required = false) Long orgId) {
        return R.ok(deviceService.getDeviceStats(orgId));
    }

    @GetMapping("/admin/devices/online")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<List<Device>> getOnlineDevices(
            @RequestParam(required = false) Long orgId) {
        return R.ok(deviceService.getOnlineDevices(orgId));
    }

    @GetMapping("/client/devices")
    public R<List<Device>> getMyDevices() {
        return R.ok(List.of());
    }

    @PostMapping("/client/heartbeat")
    public R<Device> heartbeat(@RequestBody Map<String, Object> body) {
        String deviceId = (String) body.get("deviceId");
        String deviceName = (String) body.get("deviceName");
        String platform = (String) body.get("platform");
        String appVersion = (String) body.get("appVersion");
        String ipAddress = (String) body.get("ipAddress");
        String macAddress = (String) body.get("macAddress");

        java.math.BigDecimal cpuUsage = body.get("cpuUsage") != null
                ? new java.math.BigDecimal(body.get("cpuUsage").toString()) : null;
        Long memoryTotal = body.get("memoryTotal") != null ? Long.valueOf(body.get("memoryTotal").toString()) : null;
        Long memoryUsed = body.get("memoryUsed") != null ? Long.valueOf(body.get("memoryUsed").toString()) : null;
        Long diskTotal = body.get("diskTotal") != null ? Long.valueOf(body.get("diskTotal").toString()) : null;
        Long diskUsed = body.get("diskUsed") != null ? Long.valueOf(body.get("diskUsed").toString()) : null;

        return R.ok(deviceService.heartbeat(deviceId, deviceName, platform, appVersion,
                null, cpuUsage, memoryTotal, memoryUsed, diskTotal, diskUsed, ipAddress, macAddress));
    }
}
