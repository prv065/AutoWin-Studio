package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.License;
import com.autowin.studio.dal.entity.LicenseAllocation;
import com.autowin.studio.dal.mapper.LicenseAllocationMapper;
import com.autowin.studio.dal.mapper.LicenseMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class LicenseService {

    private final LicenseMapper licenseMapper;
    private final LicenseAllocationMapper licenseAllocationMapper;

    @Value("${autowin.license.license-path:/data/license}")
    private String licensePath;

    public PageResult<License> listLicenses(String status, int page, int pageSize) {
        LambdaQueryWrapper<License> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(License::getStatus, status);
        }
        wrapper.orderByDesc(License::getCreatedAt);

        Page<License> result = licenseMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public License getLicenseById(Long id) {
        License license = licenseMapper.selectById(id);
        if (license == null) {
            throw new BusinessException(ErrorCode.LICENSE_NOT_FOUND);
        }
        return license;
    }

    public License getLicenseByMachineCode(String machineCode) {
        License license = licenseMapper.selectOne(
                new LambdaQueryWrapper<License>()
                        .eq(License::getMachineCode, machineCode)
                        .eq(License::getStatus, "active"));
        if (license == null) {
            throw new BusinessException(ErrorCode.LICENSE_NOT_FOUND);
        }
        return license;
    }

    @Transactional
    public License uploadLicense(String machineCode, String contactName, String contactPhone,
                                 int maxUsers, int maxDevices, String validFrom, String validTo,
                                 String modules, MultipartFile file) throws IOException {
        String licenseId = "LIC-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                + "-" + String.format("%03d", licenseMapper.selectCount(null) + 1);

        Path dir = Paths.get(licensePath);
        if (!Files.exists(dir)) {
            Files.createDirectories(dir);
        }

        String fileName = licenseId + ".lic";
        Path filePath = dir.resolve(fileName);
        file.transferTo(filePath.toFile());

        String sha256 = calculateSha256(filePath);

        License license = new License();
        license.setLicenseId(licenseId);
        license.setMachineCode(machineCode);
        license.setContactName(contactName);
        license.setContactPhone(contactPhone);
        license.setMaxUsers(maxUsers);
        license.setMaxDevices(maxDevices);
        license.setAllocatedUsers(0);
        license.setAllocatedDevices(0);
        license.setValidFrom(LocalDate.parse(validFrom));
        license.setValidTo(LocalDate.parse(validTo));
        license.setModules(modules);
        license.setStatus("active");
        license.setFilePath(filePath.toString());
        license.setFileSha256(sha256);
        license.setIssuedAt(LocalDateTime.now());
        license.setIssuedBy("AutoWin Studio");
        license.setLastVerifiedAt(LocalDateTime.now());

        licenseMapper.insert(license);
        return license;
    }

    @Transactional
    public LicenseAllocation allocateLicense(Long licenseId, Long orgId, int allocatedUsers,
                                              int allocatedDevices, String allocatedModules,
                                              String validTo, Long createdBy) {
        License license = getLicenseById(licenseId);

        if (license.getAllocatedUsers() + allocatedUsers > license.getMaxUsers()) {
            throw new BusinessException(ErrorCode.LICENSE_USERS_EXCEEDED);
        }
        if (license.getAllocatedDevices() + allocatedDevices > license.getMaxDevices()) {
            throw new BusinessException(ErrorCode.LICENSE_DEVICES_EXCEEDED);
        }

        LicenseAllocation allocation = new LicenseAllocation();
        allocation.setLicenseId(licenseId);
        allocation.setOrgId(orgId);
        allocation.setAllocatedUsers(allocatedUsers);
        allocation.setAllocatedDevices(allocatedDevices);
        allocation.setAllocatedModules(allocatedModules);
        allocation.setValidTo(LocalDate.parse(validTo));
        allocation.setStatus("active");
        allocation.setCreatedBy(createdBy);

        licenseAllocationMapper.insert(allocation);

        license.setAllocatedUsers(license.getAllocatedUsers() + allocatedUsers);
        license.setAllocatedDevices(license.getAllocatedDevices() + allocatedDevices);
        licenseMapper.updateById(license);

        return allocation;
    }

    public List<LicenseAllocation> getAllocationsByOrgId(Long orgId) {
        return licenseAllocationMapper.selectList(
                new LambdaQueryWrapper<LicenseAllocation>()
                        .eq(LicenseAllocation::getOrgId, orgId)
                        .eq(LicenseAllocation::getStatus, "active"));
    }

    @Transactional
    public void verifyLicense(Long id) {
        License license = getLicenseById(id);
        LocalDate now = LocalDate.now();

        if (now.isAfter(license.getValidTo())) {
            license.setStatus("expired");
        } else if (now.isAfter(license.getValidTo().minusDays(30))) {
            license.setStatus("expiring");
        } else {
            license.setStatus("active");
        }

        license.setLastVerifiedAt(LocalDateTime.now());
        licenseMapper.updateById(license);
    }

    @Transactional
    public void revokeLicense(Long id) {
        License license = getLicenseById(id);
        license.setStatus("revoked");
        licenseMapper.updateById(license);

        licenseAllocationMapper.update(null,
                new com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper<LicenseAllocation>()
                        .eq(LicenseAllocation::getLicenseId, id)
                        .set(LicenseAllocation::getStatus, "revoked"));
    }

    private String calculateSha256(Path filePath) throws IOException {
        byte[] fileBytes = Files.readAllBytes(filePath);
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(fileBytes);
            return HexFormat.of().formatHex(hash);
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not found", e);
        }
    }
}
