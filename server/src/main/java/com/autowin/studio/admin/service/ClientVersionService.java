package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.ClientVersion;
import com.autowin.studio.dal.mapper.ClientVersionMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class ClientVersionService {

    private final ClientVersionMapper clientVersionMapper;

    public PageResult<ClientVersion> listVersions(Long tenantId, String platform, String status,
                                                    int page, int pageSize) {
        LambdaQueryWrapper<ClientVersion> wrapper = new LambdaQueryWrapper<>();
        if (tenantId != null) {
            wrapper.eq(ClientVersion::getTenantId, tenantId);
        }
        if (platform != null && !platform.isEmpty()) {
            wrapper.eq(ClientVersion::getPlatform, platform);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ClientVersion::getStatus, status);
        }
        wrapper.orderByDesc(ClientVersion::getCreatedAt);

        Page<ClientVersion> result = clientVersionMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public ClientVersion getVersionById(Long id) {
        ClientVersion version = clientVersionMapper.selectById(id);
        if (version == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "版本不存在");
        }
        return version;
    }

    @Transactional
    public ClientVersion createVersion(ClientVersion version) {
        Long count = clientVersionMapper.selectCount(
                new LambdaQueryWrapper<ClientVersion>()
                        .eq(ClientVersion::getVersion, version.getVersion())
                        .eq(ClientVersion::getPlatform, version.getPlatform()));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该版本号+平台已存在");
        }
        if (version.getStatus() == null) {
            version.setStatus("draft");
        }
        if (version.getDownloadCount() == null) {
            version.setDownloadCount(0);
        }
        if (version.getIsForce() == null) {
            version.setIsForce(0);
        }
        clientVersionMapper.insert(version);
        return version;
    }

    @Transactional
    public ClientVersion updateVersion(Long id, ClientVersion updates) {
        ClientVersion version = getVersionById(id);
        if (updates.getChangelog() != null) version.setChangelog(updates.getChangelog());
        if (updates.getIsForce() != null) version.setIsForce(updates.getIsForce());
        if (updates.getGrayscaleMode() != null) version.setGrayscaleMode(updates.getGrayscaleMode());
        if (updates.getGrayscalePercentage() != null) version.setGrayscalePercentage(updates.getGrayscalePercentage());
        if (updates.getFileUrl() != null) version.setFileUrl(updates.getFileUrl());
        if (updates.getFileSize() != null) version.setFileSize(updates.getFileSize());
        if (updates.getSha256() != null) version.setSha256(updates.getSha256());
        clientVersionMapper.updateById(version);
        return version;
    }

    @Transactional
    public void deleteVersion(Long id) {
        ClientVersion version = getVersionById(id);
        if ("published".equals(version.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "已发布的版本不能删除，请先下架");
        }
        clientVersionMapper.deleteById(id);
    }

    @Transactional
    public ClientVersion publishVersion(Long id) {
        ClientVersion version = getVersionById(id);
        if ("published".equals(version.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "版本已发布");
        }
        version.setStatus("published");
        version.setPublishedAt(LocalDateTime.now());
        clientVersionMapper.updateById(version);
        return version;
    }

    @Transactional
    public ClientVersion offlineVersion(Long id) {
        ClientVersion version = getVersionById(id);
        version.setStatus("offline");
        clientVersionMapper.updateById(version);
        return version;
    }

    @Transactional
    public ClientVersion startGrayscale(Long id, Integer percentage) {
        ClientVersion version = getVersionById(id);
        if (!"published".equals(version.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "只有已发布的版本才能开启灰度");
        }
        if (percentage == null || percentage < 1 || percentage > 100) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "灰度百分比须在1-100之间");
        }
        version.setGrayscaleMode("percentage");
        version.setGrayscalePercentage(percentage);
        version.setGrayscaleStatus("running");
        clientVersionMapper.updateById(version);
        return version;
    }

    @Transactional
    public ClientVersion stopGrayscale(Long id) {
        ClientVersion version = getVersionById(id);
        version.setGrayscaleMode(null);
        version.setGrayscalePercentage(null);
        version.setGrayscaleStatus(null);
        clientVersionMapper.updateById(version);
        return version;
    }

    public ClientVersion checkUpdate(String currentVersion, String platform, Long tenantId, String deviceId) {
        List<ClientVersion> versions = clientVersionMapper.selectList(
                new LambdaQueryWrapper<ClientVersion>()
                        .eq(ClientVersion::getStatus, "published")
                        .eq(ClientVersion::getPlatform, platform)
                        .eq(tenantId != null, ClientVersion::getTenantId, tenantId)
                        .orderByDesc(ClientVersion::getPublishedAt));

        for (ClientVersion v : versions) {
            if (compareVersions(v.getVersion(), currentVersion) > 0) {
                if ("percentage".equals(v.getGrayscaleMode()) && "running".equals(v.getGrayscaleStatus())) {
                    int hash = Math.abs(deviceId != null ? deviceId.hashCode() : 0);
                    if (hash % 100 >= v.getGrayscalePercentage()) {
                        continue;
                    }
                }
                return v;
            }
        }
        return null;
    }

    @Transactional
    public ClientVersion recordDownload(Long id) {
        ClientVersion version = getVersionById(id);
        version.setDownloadCount(version.getDownloadCount() + 1);
        clientVersionMapper.updateById(version);
        return version;
    }

    private int compareVersions(String v1, String v2) {
        String[] parts1 = v1.replace("v", "").split("\\.");
        String[] parts2 = v2.replace("v", "").split("\\.");
        int maxLen = Math.max(parts1.length, parts2.length);
        for (int i = 0; i < maxLen; i++) {
            int p1 = i < parts1.length ? Integer.parseInt(parts1[i]) : 0;
            int p2 = i < parts2.length ? Integer.parseInt(parts2[i]) : 0;
            if (p1 != p2) return Integer.compare(p1, p2);
        }
        return 0;
    }
}
