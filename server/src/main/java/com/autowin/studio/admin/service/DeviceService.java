package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.Device;
import com.autowin.studio.dal.mapper.DeviceMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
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
public class DeviceService {

    private final DeviceMapper deviceMapper;

    public PageResult<Device> listDevices(Long orgId, Long userId, String platform, String status,
                                          String keyword, int page, int pageSize) {
        LambdaQueryWrapper<Device> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(Device::getOrgId, orgId);
        }
        if (userId != null) {
            wrapper.eq(Device::getUserId, userId);
        }
        if (platform != null && !platform.isEmpty()) {
            wrapper.eq(Device::getPlatform, platform);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Device::getStatus, status);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Device::getDeviceName, keyword)
                    .or().like(Device::getDeviceId, keyword));
        }
        wrapper.orderByDesc(Device::getCreatedAt);

        Page<Device> result = deviceMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public Device getDeviceById(Long id) {
        Device device = deviceMapper.selectById(id);
        if (device == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "设备不存在");
        }
        return device;
    }

    public Device getDeviceByDeviceId(String deviceId) {
        Device device = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>().eq(Device::getDeviceId, deviceId));
        if (device == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "设备不存在");
        }
        return device;
    }

    @Transactional
    public void unbindDevice(Long id) {
        Device device = getDeviceById(id);
        device.setStatus("disabled");
        device.setUnboundAt(LocalDateTime.now());
        deviceMapper.updateById(device);
    }

    @Transactional
    public void unbindDeviceByDeviceId(String deviceId) {
        Device device = getDeviceByDeviceId(deviceId);
        device.setStatus("disabled");
        device.setUnboundAt(LocalDateTime.now());
        deviceMapper.updateById(device);
    }

    @Transactional
    public Device heartbeat(String deviceId, String deviceName, String platform,
                            String appVersion, String cpuModel, java.math.BigDecimal cpuUsage,
                            Long memoryTotal, Long memoryUsed, Long diskTotal, Long diskUsed,
                            String ipAddress, String macAddress) {
        Device device = deviceMapper.selectOne(
                new LambdaQueryWrapper<Device>().eq(Device::getDeviceId, deviceId));

        if (device == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "设备不存在");
        }

        if ("disabled".equals(device.getStatus())) {
            throw new BusinessException(ErrorCode.AUTH_DEVICE_UNBOUND);
        }

        device.setStatus("online");
        device.setLastHeartbeatAt(LocalDateTime.now());
        if (deviceName != null) device.setDeviceName(deviceName);
        if (platform != null) device.setPlatform(platform);
        if (appVersion != null) device.setAppVersion(appVersion);
        if (cpuModel != null) device.setCpuModel(cpuModel);
        if (cpuUsage != null) device.setCpuUsage(cpuUsage);
        if (memoryTotal != null) device.setMemoryTotal(memoryTotal);
        if (memoryUsed != null) device.setMemoryUsed(memoryUsed);
        if (diskTotal != null) device.setDiskTotal(diskTotal);
        if (diskUsed != null) device.setDiskUsed(diskUsed);
        if (ipAddress != null) device.setIpAddress(ipAddress);
        if (macAddress != null) device.setMacAddress(macAddress);

        deviceMapper.updateById(device);
        return device;
    }

    public List<Device> getDevicesByUserId(Long userId) {
        return deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getUserId, userId)
                        .ne(Device::getStatus, "disabled")
                        .orderByDesc(Device::getLastHeartbeatAt));
    }

    public Map<String, Object> getDeviceStats(Long orgId) {
        LambdaQueryWrapper<Device> baseWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            baseWrapper.eq(Device::getOrgId, orgId);
        }

        Long totalDevices = deviceMapper.selectCount(baseWrapper);

        LambdaQueryWrapper<Device> onlineWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            onlineWrapper.eq(Device::getOrgId, orgId);
        }
        onlineWrapper.eq(Device::getStatus, "online");
        Long onlineDevices = deviceMapper.selectCount(onlineWrapper);

        LambdaQueryWrapper<Device> offlineWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            offlineWrapper.eq(Device::getOrgId, orgId);
        }
        offlineWrapper.eq(Device::getStatus, "offline");
        Long offlineDevices = deviceMapper.selectCount(offlineWrapper);

        LambdaQueryWrapper<Device> disabledWrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            disabledWrapper.eq(Device::getOrgId, orgId);
        }
        disabledWrapper.eq(Device::getStatus, "disabled");
        Long disabledDevices = deviceMapper.selectCount(disabledWrapper);

        return Map.of(
                "total", totalDevices,
                "online", onlineDevices,
                "offline", offlineDevices,
                "disabled", disabledDevices);
    }

    @Transactional
    public int markOfflineDevices() {
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(10);
        List<Device> staleDevices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getStatus, "online")
                        .lt(Device::getLastHeartbeatAt, threshold));

        int count = 0;
        for (Device device : staleDevices) {
            device.setStatus("offline");
            deviceMapper.updateById(device);
            count++;
        }

        if (count > 0) {
            log.info("Marked {} devices as offline due to heartbeat timeout", count);
        }
        return count;
    }

    public List<Device> getOnlineDevices(Long orgId) {
        LambdaQueryWrapper<Device> wrapper = new LambdaQueryWrapper<Device>()
                .eq(Device::getStatus, "online")
                .orderByDesc(Device::getLastHeartbeatAt);
        if (orgId != null) {
            wrapper.eq(Device::getOrgId, orgId);
        }
        return deviceMapper.selectList(wrapper);
    }
}
