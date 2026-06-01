package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.Device;
import com.autowin.studio.dal.mapper.DeviceMapper;
import com.autowin.studio.websocket.WebSocketSessionManager;
import com.autowin.studio.websocket.message.WsMessage;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class DeviceSessionService {

    private final DeviceMapper deviceMapper;
    private final StringRedisTemplate redisTemplate;
    private final WebSocketSessionManager sessionManager;

    private static final String DEVICE_SESSION_PREFIX = "device:session:";
    private static final String USER_DEVICES_PREFIX = "user:devices:";
    private static final long SESSION_TTL_HOURS = 24;

    @Transactional
    public void forceKickDevice(Long deviceId) {
        Device device = deviceMapper.selectById(deviceId);
        if (device == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "设备不存在");
        }

        sessionManager.closeSession(device.getUserId(), "user", device.getDeviceId(), "管理员强制下线");

        String sessionKey = DEVICE_SESSION_PREFIX + device.getUserId() + ":" + device.getDeviceId();
        redisTemplate.delete(sessionKey);

        String userDevicesKey = USER_DEVICES_PREFIX + device.getUserId();
        redisTemplate.opsForSet().remove(userDevicesKey, device.getDeviceId());

        device.setStatus("offline");
        deviceMapper.updateById(device);

        log.info("Device force kicked: userId={}, deviceId={}, kicked by admin", device.getUserId(), device.getDeviceId());
    }

    @Transactional
    public void forceKickUserAllDevices(Long userId) {
        List<Device> devices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getUserId, userId)
                        .eq(Device::getStatus, "online"));

        for (Device device : devices) {
            sessionManager.closeSession(userId, "user", device.getDeviceId(), "管理员强制全部下线");
            device.setStatus("offline");
            deviceMapper.updateById(device);
        }

        String userDevicesKey = USER_DEVICES_PREFIX + userId;
        redisTemplate.delete(userDevicesKey);

        Set<String> keys = redisTemplate.keys(DEVICE_SESSION_PREFIX + userId + ":*");
        if (keys != null && !keys.isEmpty()) {
            redisTemplate.delete(keys);
        }

        log.info("All devices force kicked: userId={}, count={}", userId, devices.size());
    }

    public void registerDeviceSession(Long userId, String deviceId, String accessToken) {
        String sessionKey = DEVICE_SESSION_PREFIX + userId + ":" + deviceId;
        redisTemplate.opsForValue().set(sessionKey, accessToken, SESSION_TTL_HOURS, TimeUnit.HOURS);

        String userDevicesKey = USER_DEVICES_PREFIX + userId;
        redisTemplate.opsForSet().add(userDevicesKey, deviceId);
        redisTemplate.expire(userDevicesKey, SESSION_TTL_HOURS, TimeUnit.HOURS);
    }

    public void removeDeviceSession(Long userId, String deviceId) {
        String sessionKey = DEVICE_SESSION_PREFIX + userId + ":" + deviceId;
        redisTemplate.delete(sessionKey);

        String userDevicesKey = USER_DEVICES_PREFIX + userId;
        redisTemplate.opsForSet().remove(userDevicesKey, deviceId);
    }

    public int getActiveDeviceCount(Long userId) {
        String userDevicesKey = USER_DEVICES_PREFIX + userId;
        Set<String> deviceIds = redisTemplate.opsForSet().members(userDevicesKey);
        if (deviceIds == null || deviceIds.isEmpty()) {
            return 0;
        }

        int activeCount = 0;
        for (String deviceId : deviceIds) {
            String sessionKey = DEVICE_SESSION_PREFIX + userId + ":" + deviceId;
            if (Boolean.TRUE.equals(redisTemplate.hasKey(sessionKey))) {
                activeCount++;
            } else {
                redisTemplate.opsForSet().remove(userDevicesKey, deviceId);
            }
        }

        return activeCount;
    }

    public boolean isDeviceSessionValid(Long userId, String deviceId) {
        String sessionKey = DEVICE_SESSION_PREFIX + userId + ":" + deviceId;
        return Boolean.TRUE.equals(redisTemplate.hasKey(sessionKey));
    }

    @Transactional
    public void cleanupExpiredDeviceSessions() {
        List<Device> onlineDevices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .eq(Device::getStatus, "online")
                        .lt(Device::getLastHeartbeatAt, LocalDateTime.now().minusMinutes(10)));

        int cleanedCount = 0;
        for (Device device : onlineDevices) {
            String sessionKey = DEVICE_SESSION_PREFIX + device.getUserId() + ":" + device.getDeviceId();
            if (!Boolean.TRUE.equals(redisTemplate.hasKey(sessionKey))) {
                device.setStatus("offline");
                deviceMapper.updateById(device);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            log.info("Cleaned up {} expired device sessions", cleanedCount);
        }
    }

    @Transactional
    public void autoUnbindExpiredDevices(int daysThreshold) {
        LocalDateTime threshold = LocalDateTime.now().minusDays(daysThreshold);

        List<Device> expiredDevices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>()
                        .ne(Device::getStatus, "disabled")
                        .lt(Device::getLastLoginAt, threshold));

        int unboundCount = 0;
        for (Device device : expiredDevices) {
            device.setStatus("disabled");
            device.setUnboundAt(LocalDateTime.now());
            deviceMapper.updateById(device);
            unboundCount++;

            sessionManager.closeSession(device.getUserId(), "user", device.getDeviceId(), "设备超过" + daysThreshold + "天未登录，已自动解绑");
        }

        if (unboundCount > 0) {
            log.info("Auto-unbound {} expired devices (threshold={} days)", unboundCount, daysThreshold);
        }
    }
}
