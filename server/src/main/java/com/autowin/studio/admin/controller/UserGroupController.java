package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.UserGroupService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.UserGroup;
import com.autowin.studio.dal.entity.UserGroupMember;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/user-groups")
@RequiredArgsConstructor
public class UserGroupController {

    private final UserGroupService userGroupService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<UserGroup>> listGroups(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(userGroupService.listGroups(orgId, type, keyword, page, pageSize));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<UserGroup> getGroup(@PathVariable Long id) {
        return R.ok(userGroupService.getGroupById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_user_group", module = "user_group", targetType = "user_group")
    public R<UserGroup> createGroup(@RequestBody UserGroup group) {
        return R.ok(userGroupService.createGroup(group));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_user_group", module = "user_group", targetType = "user_group")
    public R<UserGroup> updateGroup(@PathVariable Long id, @RequestBody UserGroup group) {
        return R.ok(userGroupService.updateGroup(id, group));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "delete_user_group", module = "user_group", targetType = "user_group")
    public R<Void> deleteGroup(@PathVariable Long id) {
        userGroupService.deleteGroup(id);
        return R.ok();
    }

    @GetMapping("/{id}/members")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<UserGroupMember>> getMembers(@PathVariable Long id) {
        return R.ok(userGroupService.getGroupMembers(id));
    }

    @PostMapping("/{id}/members")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "add_group_member", module = "user_group", targetType = "group_member")
    public R<UserGroupMember> addMember(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        String source = (String) body.getOrDefault("source", "manual");
        return R.ok(userGroupService.addMember(id, userId, source));
    }

    @DeleteMapping("/{groupId}/members/{userId}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "remove_group_member", module = "user_group", targetType = "group_member")
    public R<Void> removeMember(@PathVariable Long groupId, @PathVariable Long userId) {
        userGroupService.removeMember(groupId, userId);
        return R.ok();
    }

    @PostMapping("/{id}/members/batch")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "batch_add_group_members", module = "user_group", targetType = "group_member")
    public R<Void> batchAddMembers(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Long> userIds = ((List<Number>) body.get("userIds")).stream()
                .map(Number::longValue).toList();
        String source = (String) body.getOrDefault("source", "batch");
        userGroupService.batchAddMembers(id, userIds, source);
        return R.ok();
    }
}
