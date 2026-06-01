package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.dto.PasswordChangeRequest;
import com.autowin.studio.admin.dto.UserCreateRequest;
import com.autowin.studio.admin.dto.UserUpdateRequest;
import com.autowin.studio.admin.service.UserService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<User> createUser(@Valid @RequestBody UserCreateRequest request) {
        return R.ok(userService.createUser(request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<User> getUser(@PathVariable Long id) {
        return R.ok(userService.getUserById(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<PageResult<User>> listUsers(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(userService.listUsers(orgId, keyword, role, status, page, pageSize));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<User> updateUser(@PathVariable Long id, @RequestBody UserUpdateRequest request) {
        return R.ok(userService.updateUser(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return R.ok();
    }

    @PutMapping("/{id}/enable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> enableUser(@PathVariable Long id) {
        userService.enableUser(id);
        return R.ok();
    }

    @PutMapping("/{id}/disable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> disableUser(@PathVariable Long id) {
        userService.disableUser(id);
        return R.ok();
    }

    @PutMapping("/{id}/reset-password")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> resetPassword(@PathVariable Long id, @Valid @RequestBody PasswordChangeRequest request) {
        userService.resetPassword(id, request);
        return R.ok();
    }
}
