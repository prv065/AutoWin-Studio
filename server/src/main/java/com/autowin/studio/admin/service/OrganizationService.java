package com.autowin.studio.admin.service;

import com.autowin.studio.admin.dto.OrgCreateRequest;
import com.autowin.studio.admin.dto.OrgUpdateRequest;
import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.Organization;
import com.autowin.studio.dal.entity.User;
import com.autowin.studio.dal.mapper.OrganizationMapper;
import com.autowin.studio.dal.mapper.UserMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationMapper organizationMapper;
    private final UserMapper userMapper;

    private static final int MAX_DEPTH = 5;

    @Transactional
    public Organization createOrg(OrgCreateRequest request) {
        Organization parent = null;
        int depth = 1;
        String parentPath = "/";

        if (request.getParentId() != null && request.getParentId() > 0) {
            parent = organizationMapper.selectById(request.getParentId());
            if (parent == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND, "父组织不存在");
            }
            if (parent.getStatus() != 1) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "父组织已被禁用");
            }
            depth = parent.getDepth() + 1;
            if (depth > MAX_DEPTH) {
                throw new BusinessException(ErrorCode.ORG_DEPTH_EXCEED);
            }
            parentPath = parent.getPath();
        }

        Organization org = new Organization();
        org.setTenantId(0L);
        org.setName(request.getName());
        org.setParentId(request.getParentId() != null ? request.getParentId() : 0L);
        org.setDepth(depth);
        org.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        org.setDescription(request.getDescription());
        org.setStatus(1);

        organizationMapper.insert(org);

        org.setPath(parentPath + org.getId() + "/");
        organizationMapper.updateById(org);

        return org;
    }

    public Organization getOrgById(Long id) {
        Organization org = organizationMapper.selectById(id);
        if (org == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "组织不存在");
        }
        return org;
    }

    public List<Organization> listOrgTree(Long tenantId) {
        return organizationMapper.selectList(
                new LambdaQueryWrapper<Organization>()
                        .eq(tenantId != null, Organization::getTenantId, tenantId)
                        .orderByAsc(Organization::getPath));
    }

    public List<Organization> getSubOrgs(Long parentId) {
        Organization parent = organizationMapper.selectById(parentId);
        if (parent == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "父组织不存在");
        }
        return organizationMapper.selectList(
                new LambdaQueryWrapper<Organization>()
                        .likeRight(Organization::getPath, parent.getPath())
                        .orderByAsc(Organization::getPath));
    }

    @Transactional
    public Organization updateOrg(Long id, OrgUpdateRequest request) {
        Organization org = getOrgById(id);

        if (request.getName() != null) org.setName(request.getName());
        if (request.getDescription() != null) org.setDescription(request.getDescription());
        if (request.getSortOrder() != null) org.setSortOrder(request.getSortOrder());

        organizationMapper.updateById(org);
        return org;
    }

    @Transactional
    public void deleteOrg(Long id) {
        Organization org = getOrgById(id);

        Long userCount = userMapper.selectCount(
                new LambdaQueryWrapper<User>().eq(User::getOrgId, id));
        if (userCount > 0) {
            throw new BusinessException(ErrorCode.ORG_HAS_USERS);
        }

        Long subOrgCount = organizationMapper.selectCount(
                new LambdaQueryWrapper<Organization>()
                        .ne(Organization::getId, id)
                        .likeRight(Organization::getPath, org.getPath()));
        if (subOrgCount > 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "存在子组织，禁止删除");
        }

        organizationMapper.deleteById(id);
    }

    @Transactional
    public void enableOrg(Long id) {
        Organization org = getOrgById(id);
        org.setStatus(1);
        organizationMapper.updateById(org);
    }

    @Transactional
    public void disableOrg(Long id) {
        Organization org = getOrgById(id);
        org.setStatus(0);
        organizationMapper.updateById(org);
    }
}
