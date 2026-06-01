package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.UserGroup;
import com.autowin.studio.dal.entity.UserGroupMember;
import com.autowin.studio.dal.mapper.UserGroupMapper;
import com.autowin.studio.dal.mapper.UserGroupMemberMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserGroupService {

    private final UserGroupMapper userGroupMapper;
    private final UserGroupMemberMapper userGroupMemberMapper;

    public PageResult<UserGroup> listGroups(Long orgId, String type, String keyword,
                                             int page, int pageSize) {
        LambdaQueryWrapper<UserGroup> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(UserGroup::getOrgId, orgId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(UserGroup::getType, type);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(UserGroup::getName, keyword);
        }
        wrapper.orderByDesc(UserGroup::getCreatedAt);

        Page<UserGroup> result = userGroupMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public UserGroup getGroupById(Long id) {
        UserGroup group = userGroupMapper.selectById(id);
        if (group == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "用户组不存在");
        }
        return group;
    }

    @Transactional
    public UserGroup createGroup(UserGroup group) {
        Long count = userGroupMapper.selectCount(
                new LambdaQueryWrapper<UserGroup>()
                        .eq(UserGroup::getOrgId, group.getOrgId())
                        .eq(UserGroup::getName, group.getName()));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "用户组名称已存在");
        }
        if (group.getMemberCount() == null) {
            group.setMemberCount(0);
        }
        if (group.getType() == null) {
            group.setType("manual");
        }
        userGroupMapper.insert(group);
        return group;
    }

    @Transactional
    public UserGroup updateGroup(Long id, UserGroup updates) {
        UserGroup group = getGroupById(id);
        if (updates.getName() != null) group.setName(updates.getName());
        if (updates.getDescription() != null) group.setDescription(updates.getDescription());
        if (updates.getIcon() != null) group.setIcon(updates.getIcon());
        if (updates.getConditions() != null) group.setConditions(updates.getConditions());
        userGroupMapper.updateById(group);
        return group;
    }

    @Transactional
    public void deleteGroup(Long id) {
        getGroupById(id);
        userGroupMemberMapper.delete(
                new LambdaQueryWrapper<UserGroupMember>().eq(UserGroupMember::getGroupId, id));
        userGroupMapper.deleteById(id);
    }

    public List<UserGroupMember> getGroupMembers(Long groupId) {
        getGroupById(groupId);
        return userGroupMemberMapper.selectList(
                new LambdaQueryWrapper<UserGroupMember>()
                        .eq(UserGroupMember::getGroupId, groupId)
                        .orderByAsc(UserGroupMember::getCreatedAt));
    }

    @Transactional
    public UserGroupMember addMember(Long groupId, Long userId, String source) {
        getGroupById(groupId);
        Long count = userGroupMemberMapper.selectCount(
                new LambdaQueryWrapper<UserGroupMember>()
                        .eq(UserGroupMember::getGroupId, groupId)
                        .eq(UserGroupMember::getUserId, userId));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "用户已在组中");
        }
        UserGroupMember member = new UserGroupMember();
        member.setGroupId(groupId);
        member.setUserId(userId);
        member.setSource(source != null ? source : "manual");
        userGroupMemberMapper.insert(member);

        UserGroup group = getGroupById(groupId);
        group.setMemberCount(group.getMemberCount() + 1);
        userGroupMapper.updateById(group);

        return member;
    }

    @Transactional
    public void removeMember(Long groupId, Long userId) {
        getGroupById(groupId);
        userGroupMemberMapper.delete(
                new LambdaQueryWrapper<UserGroupMember>()
                        .eq(UserGroupMember::getGroupId, groupId)
                        .eq(UserGroupMember::getUserId, userId));

        UserGroup group = getGroupById(groupId);
        group.setMemberCount(Math.max(0, group.getMemberCount() - 1));
        userGroupMapper.updateById(group);
    }

    @Transactional
    public void batchAddMembers(Long groupId, List<Long> userIds, String source) {
        getGroupById(groupId);
        for (Long userId : userIds) {
            Long count = userGroupMemberMapper.selectCount(
                    new LambdaQueryWrapper<UserGroupMember>()
                            .eq(UserGroupMember::getGroupId, groupId)
                            .eq(UserGroupMember::getUserId, userId));
            if (count == 0) {
                UserGroupMember member = new UserGroupMember();
                member.setGroupId(groupId);
                member.setUserId(userId);
                member.setSource(source != null ? source : "manual");
                userGroupMemberMapper.insert(member);
            }
        }
        long memberCount = userGroupMemberMapper.selectCount(
                new LambdaQueryWrapper<UserGroupMember>().eq(UserGroupMember::getGroupId, groupId));
        UserGroup group = getGroupById(groupId);
        group.setMemberCount((int) memberCount);
        userGroupMapper.updateById(group);
    }
}
