package com.autowin.studio.admin.service;

import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.LoginLog;
import com.autowin.studio.dal.entity.OperationLog;
import com.autowin.studio.dal.mapper.LoginLogMapper;
import com.autowin.studio.dal.mapper.OperationLogMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogService {

    private final LoginLogMapper loginLogMapper;
    private final OperationLogMapper operationLogMapper;

    public PageResult<LoginLog> listLoginLogs(String username, String userType, String loginResult,
                                               String ipAddress, String startTime, String endTime,
                                               String port, int page, int pageSize) {
        LambdaQueryWrapper<LoginLog> wrapper = new LambdaQueryWrapper<>();
        if (username != null && !username.isEmpty()) {
            wrapper.like(LoginLog::getUsername, username);
        }
        if (userType != null && !userType.isEmpty()) {
            wrapper.eq(LoginLog::getUserType, userType);
        }
        if (loginResult != null && !loginResult.isEmpty()) {
            wrapper.eq(LoginLog::getLoginResult, loginResult);
        }
        if (ipAddress != null && !ipAddress.isEmpty()) {
            wrapper.like(LoginLog::getIpAddress, ipAddress);
        }
        if (startTime != null && !startTime.isEmpty()) {
            wrapper.ge(LoginLog::getLoginTime, LocalDateTime.parse(startTime));
        }
        if (endTime != null && !endTime.isEmpty()) {
            wrapper.le(LoginLog::getLoginTime, LocalDateTime.parse(endTime));
        }
        if (port != null && !port.isEmpty()) {
            wrapper.eq(LoginLog::getPort, port);
        }
        wrapper.orderByDesc(LoginLog::getLoginTime);

        Page<LoginLog> result = loginLogMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public PageResult<OperationLog> listOperationLogs(String operatorName, String operatorType,
                                                       String action, String module, String result,
                                                       String startTime, String endTime,
                                                       String port, int page, int pageSize) {
        LambdaQueryWrapper<OperationLog> wrapper = new LambdaQueryWrapper<>();
        if (operatorName != null && !operatorName.isEmpty()) {
            wrapper.like(OperationLog::getOperatorName, operatorName);
        }
        if (operatorType != null && !operatorType.isEmpty()) {
            wrapper.eq(OperationLog::getOperatorType, operatorType);
        }
        if (action != null && !action.isEmpty()) {
            wrapper.eq(OperationLog::getAction, action);
        }
        if (module != null && !module.isEmpty()) {
            wrapper.eq(OperationLog::getModule, module);
        }
        if (result != null && !result.isEmpty()) {
            wrapper.eq(OperationLog::getResult, result);
        }
        if (startTime != null && !startTime.isEmpty()) {
            wrapper.ge(OperationLog::getCreatedAt, LocalDateTime.parse(startTime));
        }
        if (endTime != null && !endTime.isEmpty()) {
            wrapper.le(OperationLog::getCreatedAt, LocalDateTime.parse(endTime));
        }
        if (port != null && !port.isEmpty()) {
            wrapper.eq(OperationLog::getPort, port);
        }
        wrapper.orderByDesc(OperationLog::getCreatedAt);

        Page<OperationLog> opResult = operationLogMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(opResult.getRecords(), opResult.getTotal(), page, pageSize);
    }

    public void recordOperationLog(Long operatorId, String operatorName, String operatorType,
                                    String action, String module, String targetType, Long targetId,
                                    String targetName, String detail, String oldValue, String newValue,
                                    String ipAddress, String userAgent, String result,
                                    String errorMessage, Integer durationMs, Long orgId, String port) {
        OperationLog log = new OperationLog();
        log.setOperatorId(operatorId);
        log.setOperatorName(operatorName);
        log.setOperatorType(operatorType);
        log.setAction(action);
        log.setModule(module);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setTargetName(targetName);
        log.setDetail(detail);
        log.setOldValue(oldValue);
        log.setNewValue(newValue);
        log.setIpAddress(ipAddress);
        log.setUserAgent(userAgent);
        log.setResult(result);
        log.setErrorMessage(errorMessage);
        log.setDurationMs(durationMs);
        log.setOrgId(orgId);
        log.setPort(port);
        operationLogMapper.insert(log);
    }
}
