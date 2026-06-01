package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.ClientPackage;
import com.autowin.studio.dal.mapper.ClientPackageMapper;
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
public class ClientPackageService {

    private final ClientPackageMapper clientPackageMapper;

    public PageResult<ClientPackage> listPackages(String platform, String channel, String status,
                                                   int page, int pageSize) {
        LambdaQueryWrapper<ClientPackage> wrapper = new LambdaQueryWrapper<>();
        if (platform != null && !platform.isEmpty()) {
            wrapper.eq(ClientPackage::getPlatform, platform);
        }
        if (channel != null && !channel.isEmpty()) {
            wrapper.eq(ClientPackage::getChannel, channel);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ClientPackage::getStatus, status);
        }
        wrapper.orderByDesc(ClientPackage::getCreatedAt);

        Page<ClientPackage> result = clientPackageMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public ClientPackage getPackageById(Long id) {
        ClientPackage pkg = clientPackageMapper.selectById(id);
        if (pkg == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "安装包不存在");
        }
        return pkg;
    }

    @Transactional
    public ClientPackage createPackage(ClientPackage pkg) {
        if (pkg.getStatus() == null) {
            pkg.setStatus("draft");
        }
        if (pkg.getDownloadCount() == null) {
            pkg.setDownloadCount(0);
        }
        if (pkg.getIsForceUpdate() == null) {
            pkg.setIsForceUpdate(0);
        }
        if (pkg.getChannel() == null) {
            pkg.setChannel("stable");
        }
        clientPackageMapper.insert(pkg);
        return pkg;
    }

    @Transactional
    public ClientPackage updatePackage(Long id, ClientPackage updates) {
        ClientPackage pkg = getPackageById(id);
        if (updates.getVersion() != null) pkg.setVersion(updates.getVersion());
        if (updates.getPlatform() != null) pkg.setPlatform(updates.getPlatform());
        if (updates.getChannel() != null) pkg.setChannel(updates.getChannel());
        if (updates.getFileUrl() != null) pkg.setFileUrl(updates.getFileUrl());
        if (updates.getFileSize() != null) pkg.setFileSize(updates.getFileSize());
        if (updates.getFileHash() != null) pkg.setFileHash(updates.getFileHash());
        if (updates.getReleaseNotes() != null) pkg.setReleaseNotes(updates.getReleaseNotes());
        if (updates.getIsForceUpdate() != null) pkg.setIsForceUpdate(updates.getIsForceUpdate());
        if (updates.getMinVersion() != null) pkg.setMinVersion(updates.getMinVersion());
        if (updates.getOrgId() != null) pkg.setOrgId(updates.getOrgId());
        clientPackageMapper.updateById(pkg);
        return pkg;
    }

    @Transactional
    public void deletePackage(Long id) {
        getPackageById(id);
        clientPackageMapper.deleteById(id);
    }

    @Transactional
    public ClientPackage publishPackage(Long id) {
        ClientPackage pkg = getPackageById(id);
        pkg.setStatus("published");
        pkg.setPublishedAt(LocalDateTime.now());
        clientPackageMapper.updateById(pkg);
        log.info("Client package published: id={}, version={}, platform={}", id, pkg.getVersion(), pkg.getPlatform());
        return pkg;
    }

    @Transactional
    public ClientPackage disablePackage(Long id) {
        ClientPackage pkg = getPackageById(id);
        pkg.setStatus("disabled");
        clientPackageMapper.updateById(pkg);
        return pkg;
    }

    public ClientPackage getLatestPackage(String platform, String channel, String currentVersion) {
        LambdaQueryWrapper<ClientPackage> wrapper = new LambdaQueryWrapper<ClientPackage>()
                .eq(ClientPackage::getStatus, "published")
                .eq(ClientPackage::getPlatform, platform)
                .eq(ClientPackage::getChannel, channel != null ? channel : "stable")
                .orderByDesc(ClientPackage::getCreatedAt)
                .last("LIMIT 1");

        ClientPackage latest = clientPackageMapper.selectOne(wrapper);
        if (latest == null) {
            return null;
        }

        if (currentVersion != null && !isNewerVersion(latest.getVersion(), currentVersion)) {
            return null;
        }

        return latest;
    }

    @Transactional
    public ClientPackage recordDownload(Long id) {
        ClientPackage pkg = getPackageById(id);
        pkg.setDownloadCount(pkg.getDownloadCount() != null ? pkg.getDownloadCount() + 1 : 1);
        clientPackageMapper.updateById(pkg);
        return pkg;
    }

    private boolean isNewerVersion(String version1, String version2) {
        String[] v1Parts = version1.replace("v", "").split("\\.");
        String[] v2Parts = version2.replace("v", "").split("\\.");

        int maxLen = Math.max(v1Parts.length, v2Parts.length);
        for (int i = 0; i < maxLen; i++) {
            int v1 = i < v1Parts.length ? Integer.parseInt(v1Parts[i]) : 0;
            int v2 = i < v2Parts.length ? Integer.parseInt(v2Parts[i]) : 0;
            if (v1 > v2) return true;
            if (v1 < v2) return false;
        }
        return false;
    }
}
