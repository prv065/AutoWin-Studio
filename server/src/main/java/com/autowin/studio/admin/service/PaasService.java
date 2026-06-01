package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.Organization;
import com.autowin.studio.dal.entity.PaasAdmin;
import com.autowin.studio.dal.entity.TenantQuota;
import com.autowin.studio.dal.mapper.OrganizationMapper;
import com.autowin.studio.dal.mapper.PaasAdminMapper;
import com.autowin.studio.dal.mapper.TenantQuotaMapper;
import com.autowin.studio.security.util.PasswordUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PaasService {

    private final PaasAdminMapper paasAdminMapper;
    private final OrganizationMapper organizationMapper;
    private final TenantQuotaMapper tenantQuotaMapper;
    private final PasswordUtil passwordUtil;

    public PageResult<PaasAdmin> listPaasAdmins(String keyword, int page, int pageSize) {
        LambdaQueryWrapper<PaasAdmin> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(PaasAdmin::getUsername, keyword)
                    .or().like(PaasAdmin::getDisplayName, keyword);
        }
        wrapper.orderByDesc(PaasAdmin::getCreatedAt);
        Page<PaasAdmin> result = paasAdminMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public PaasAdmin getPaasAdminById(Long id) {
        PaasAdmin admin = paasAdminMapper.selectById(id);
        if (admin == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "PaaS管理员不存在");
        }
        return admin;
    }

    @Transactional
    public PaasAdmin createPaasAdmin(String username, String password, String displayName,
                                      String role, String email, String phone) {
        Long count = paasAdminMapper.selectCount(
                new LambdaQueryWrapper<PaasAdmin>().eq(PaasAdmin::getUsername, username));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "用户名已存在");
        }
        String salt = passwordUtil.generateSalt();
        String hash = passwordUtil.hashPassword(password, salt);

        PaasAdmin admin = new PaasAdmin();
        admin.setUsername(username);
        admin.setPasswordHash(hash);
        admin.setPasswordSalt(salt);
        admin.setDisplayName(displayName != null ? displayName : username);
        admin.setRole(role != null ? role : "paas_admin");
        admin.setEmail(email);
        admin.setPhone(phone);
        admin.setStatus(1);
        admin.setPasswordChangedAt(LocalDateTime.now());
        paasAdminMapper.insert(admin);
        return admin;
    }

    @Transactional
    public PaasAdmin updatePaasAdmin(Long id, String displayName, String email, String phone, Integer status) {
        PaasAdmin admin = getPaasAdminById(id);
        if (displayName != null) admin.setDisplayName(displayName);
        if (email != null) admin.setEmail(email);
        if (phone != null) admin.setPhone(phone);
        if (status != null) admin.setStatus(status);
        paasAdminMapper.updateById(admin);
        return admin;
    }

    @Transactional
    public void resetPaasAdminPassword(Long id, String newPassword) {
        PaasAdmin admin = getPaasAdminById(id);
        String salt = passwordUtil.generateSalt();
        String hash = passwordUtil.hashPassword(newPassword, salt);
        admin.setPasswordHash(hash);
        admin.setPasswordSalt(salt);
        admin.setPasswordChangedAt(LocalDateTime.now());
        paasAdminMapper.updateById(admin);
    }

    @Transactional
    public void deletePaasAdmin(Long id) {
        PaasAdmin admin = getPaasAdminById(id);
        if ("paas_admin".equals(admin.getRole()) && paasAdminMapper.selectCount(
                new LambdaQueryWrapper<PaasAdmin>().eq(PaasAdmin::getRole, "paas_admin")) <= 1) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "不能删除最后一个PaaS管理员");
        }
        paasAdminMapper.deleteById(id);
    }

    public PageResult<Organization> listTenants(String keyword, Integer status, int page, int pageSize) {
        LambdaQueryWrapper<Organization> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Organization::getName, keyword);
        }
        if (status != null) {
            wrapper.eq(Organization::getStatus, status);
        }
        wrapper.orderByDesc(Organization::getCreatedAt);
        Page<Organization> result = organizationMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public Organization createTenant(String name, String description) {
        Organization org = new Organization();
        org.setTenantId(0L);
        org.setName(name);
        org.setParentId(0L);
        org.setDepth(1);
        org.setSortOrder(0);
        org.setDescription(description);
        org.setStatus(1);
        organizationMapper.insert(org);
        org.setPath("/" + org.getId() + "/");
        organizationMapper.updateById(org);

        TenantQuota quota = new TenantQuota();
        quota.setOrgId(org.getId());
        quota.setMaxUsers(100);
        quota.setMaxDevices(500);
        quota.setMaxStorageMb(10240);
        quota.setMaxApiCallsPerDay(100000);
        quota.setCurrentUserCount(0);
        quota.setCurrentDeviceCount(0);
        quota.setCurrentApiCallsToday(0);
        quota.setApiCallsResetDate(LocalDate.now());
        tenantQuotaMapper.insert(quota);

        return org;
    }

    public TenantQuota getTenantQuota(Long orgId) {
        TenantQuota quota = tenantQuotaMapper.selectOne(
                new LambdaQueryWrapper<TenantQuota>().eq(TenantQuota::getOrgId, orgId));
        if (quota == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "租户配额不存在");
        }
        return quota;
    }

    @Transactional
    public TenantQuota updateTenantQuota(Long orgId, Integer maxUsers, Integer maxDevices,
                                          Integer maxStorageMb, Integer maxApiCallsPerDay) {
        TenantQuota quota = getTenantQuota(orgId);
        if (maxUsers != null) quota.setMaxUsers(maxUsers);
        if (maxDevices != null) quota.setMaxDevices(maxDevices);
        if (maxStorageMb != null) quota.setMaxStorageMb(maxStorageMb);
        if (maxApiCallsPerDay != null) quota.setMaxApiCallsPerDay(maxApiCallsPerDay);
        tenantQuotaMapper.updateById(quota);
        return quota;
    }

    @Transactional
    public void enableTenant(Long orgId) {
        Organization org = organizationMapper.selectById(orgId);
        if (org == null) throw new BusinessException(ErrorCode.NOT_FOUND, "租户不存在");
        org.setStatus(1);
        organizationMapper.updateById(org);
    }

    @Transactional
    public void disableTenant(Long orgId) {
        Organization org = organizationMapper.selectById(orgId);
        if (org == null) throw new BusinessException(ErrorCode.NOT_FOUND, "租户不存在");
        org.setStatus(0);
        organizationMapper.updateById(org);
    }
}
