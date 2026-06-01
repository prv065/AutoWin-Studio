package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.LogService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.LoginLog;
import com.autowin.studio.dal.entity.OperationLog;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@RestController
@RequestMapping("/api/admin/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogService logService;

    @GetMapping("/login")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<LoginLog>> listLoginLogs(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String userType,
            @RequestParam(required = false) String loginResult,
            @RequestParam(required = false) String ipAddress,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false) String port,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(logService.listLoginLogs(username, userType, loginResult, ipAddress,
                startTime, endTime, port, page, pageSize));
    }

    @GetMapping("/operation")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<OperationLog>> listOperationLogs(
            @RequestParam(required = false) String operatorName,
            @RequestParam(required = false) String operatorType,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String module,
            @RequestParam(required = false) String result,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false) String port,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(logService.listOperationLogs(operatorName, operatorType, action, module,
                result, startTime, endTime, port, page, pageSize));
    }

    @GetMapping("/login/export")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public void exportLoginLogs(
            @RequestParam(required = false) String keyword,
            HttpServletResponse response) throws IOException {
        response.setContentType("text/csv;charset=UTF-8");
        response.setHeader("Content-Disposition", "attachment; filename=login_logs.csv");
        PrintWriter writer = response.getWriter();
        writer.write("\uFEFF");
        writer.println("用户名,用户类型,显示名,登录时间,IP地址,客户端版本,结果,失败原因");
        PageResult<LoginLog> result = logService.listLoginLogs(keyword, null, null, null, null, null, null, 1, 10000);
        if (result != null && result.getList() != null) {
            for (LoginLog log : result.getList()) {
                writer.printf("%s,%s,%s,%s,%s,%s,%s,%s%n",
                        escapeCsv(log.getUsername()),
                        escapeCsv(log.getUserType()),
                        escapeCsv(log.getDisplayName()),
                        log.getLoginTime(),
                        escapeCsv(log.getIpAddress()),
                        escapeCsv(log.getClientVersion()),
                        escapeCsv(log.getLoginResult()),
                        escapeCsv(log.getFailureReason()));
            }
        }
        writer.flush();
    }

    @GetMapping("/operation/export")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public void exportOperationLogs(
            @RequestParam(required = false) String keyword,
            HttpServletResponse response) throws IOException {
        response.setContentType("text/csv;charset=UTF-8");
        response.setHeader("Content-Disposition", "attachment; filename=operation_logs.csv");
        PrintWriter writer = response.getWriter();
        writer.write("\uFEFF");
        writer.println("操作者,类型,动作,模块,目标类型,目标ID,IP地址,结果,时间");
        PageResult<OperationLog> result = logService.listOperationLogs(keyword, null, null, null, null, null, null, null, 1, 10000);
        if (result != null && result.getList() != null) {
            for (OperationLog log : result.getList()) {
                writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%s%n",
                        escapeCsv(log.getOperatorName()),
                        escapeCsv(log.getOperatorType()),
                        escapeCsv(log.getAction()),
                        escapeCsv(log.getModule()),
                        escapeCsv(log.getTargetType()),
                        log.getTargetId(),
                        escapeCsv(log.getIpAddress()),
                        escapeCsv(log.getResult()),
                        log.getCreatedAt());
            }
        }
        writer.flush();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
