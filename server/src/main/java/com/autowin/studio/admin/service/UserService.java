package com.autowin.studio.admin.service;

import com.autowin.studio.admin.dto.PasswordChangeRequest;
import com.autowin.studio.admin.dto.UserCreateRequest;
import com.autowin.studio.admin.dto.UserUpdateRequest;
import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.PasswordHistory;
import com.autowin.studio.dal.entity.User;
import com.autowin.studio.dal.mapper.PasswordHistoryMapper;
import com.autowin.studio.dal.mapper.UserMapper;
import com.autowin.studio.security.util.PasswordUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserMapper userMapper;
    private final PasswordHistoryMapper passwordHistoryMapper;
    private final PasswordUtil passwordUtil;

    @Transactional
    public User createUser(UserCreateRequest request) {
        Long count = userMapper.selectCount(
                new LambdaQueryWrapper<User>()
                        .eq(User::getOrgId, request.getOrgId())
                        .eq(User::getUsername, request.getUsername()));
        if (count > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "用户名已存在");
        }

        String salt = passwordUtil.generateSalt();
        String hash = passwordUtil.hashPassword(request.getPassword(), salt);

        User user = new User();
        user.setOrgId(request.getOrgId());
        user.setTeamId(request.getTeamId() != null ? request.getTeamId() : 0L);
        user.setUsername(request.getUsername());
        user.setPasswordHash(hash);
        user.setPasswordSalt(salt);
        user.setDisplayName(request.getDisplayName() != null ? request.getDisplayName() : request.getUsername());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setRole(request.getRole() != null ? request.getRole() : "operator");
        user.setMaxDevices(request.getMaxDevices() != null ? request.getMaxDevices() : 3);
        user.setStatus(1);
        user.setPasswordChangedAt(LocalDateTime.now());

        userMapper.insert(user);

        savePasswordHistory(user.getId(), hash, salt);

        return user;
    }

    public User getUserById(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "用户不存在");
        }
        return user;
    }

    public PageResult<User> listUsers(Long orgId, String keyword, String role, Integer status, int page, int pageSize) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(User::getOrgId, orgId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(User::getUsername, keyword)
                    .or().like(User::getDisplayName, keyword)
                    .or().like(User::getEmail, keyword));
        }
        if (role != null && !role.isEmpty()) {
            wrapper.eq(User::getRole, role);
        }
        if (status != null) {
            wrapper.eq(User::getStatus, status);
        }
        wrapper.orderByDesc(User::getCreatedAt);

        Page<User> result = userMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Transactional
    public User updateUser(Long id, UserUpdateRequest request) {
        User user = getUserById(id);

        if (request.getDisplayName() != null) user.setDisplayName(request.getDisplayName());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getMaxDevices() != null) user.setMaxDevices(request.getMaxDevices());
        if (request.getTeamId() != null) user.setTeamId(request.getTeamId());

        userMapper.updateById(user);
        return user;
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = getUserById(id);
        user.setStatus(0);
        userMapper.updateById(user);
    }

    @Transactional
    public void enableUser(Long id) {
        User user = getUserById(id);
        user.setStatus(1);
        userMapper.updateById(user);
    }

    @Transactional
    public void disableUser(Long id) {
        User user = getUserById(id);
        user.setStatus(0);
        userMapper.updateById(user);
    }

    @Transactional
    public void resetPassword(Long id, PasswordChangeRequest request) {
        User user = getUserById(id);

        checkPasswordHistory(user.getId(), request.getNewPassword());

        String salt = passwordUtil.generateSalt();
        String hash = passwordUtil.hashPassword(request.getNewPassword(), salt);

        user.setPasswordHash(hash);
        user.setPasswordSalt(salt);
        user.setPasswordChangedAt(LocalDateTime.now());
        userMapper.updateById(user);

        savePasswordHistory(user.getId(), hash, salt);
    }

    private void checkPasswordHistory(Long userId, String newPassword) {
        List<PasswordHistory> histories = passwordHistoryMapper.selectList(
                new LambdaQueryWrapper<PasswordHistory>()
                        .eq(PasswordHistory::getUserId, userId)
                        .eq(PasswordHistory::getUserType, "user")
                        .orderByDesc(PasswordHistory::getCreatedAt)
                        .last("LIMIT 5"));

        for (PasswordHistory ph : histories) {
            if (passwordUtil.verifyPassword(newPassword, ph.getPasswordHash(), ph.getPasswordSalt())) {
                throw new BusinessException(ErrorCode.BAD_REQUEST, "新密码不能与最近5次密码相同");
            }
        }
    }

    private void savePasswordHistory(Long userId, String hash, String salt) {
        PasswordHistory history = new PasswordHistory();
        history.setUserType("user");
        history.setUserId(userId);
        history.setPasswordHash(hash);
        history.setPasswordSalt(salt);
        passwordHistoryMapper.insert(history);
    }
}
