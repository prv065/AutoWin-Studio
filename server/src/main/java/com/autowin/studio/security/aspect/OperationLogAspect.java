package com.autowin.studio.security.aspect;

import com.autowin.studio.admin.service.LogService;
import com.autowin.studio.security.context.TenantContext;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class OperationLogAspect {

    private final LogService logService;

    @Around("@annotation(com.autowin.studio.security.aspect.OpLog)")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        long startTime = System.currentTimeMillis();
        String result = "success";
        String errorMessage = null;
        Object returnValue = null;

        try {
            returnValue = joinPoint.proceed();
            return returnValue;
        } catch (Throwable e) {
            result = "failed";
            errorMessage = e.getMessage();
            throw e;
        } finally {
            try {
                long duration = System.currentTimeMillis() - startTime;
                recordLog(joinPoint, result, errorMessage, duration);
            } catch (Exception e) {
                log.warn("Failed to record operation log: {}", e.getMessage());
            }
        }
    }

    private void recordLog(ProceedingJoinPoint joinPoint, String result,
                           String errorMessage, long durationMs) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        OpLog opLog = method.getAnnotation(OpLog.class);

        if (opLog == null) return;

        Long operatorId = TenantContext.getUserId();
        String operatorName = "";
        String operatorType = TenantContext.getUserType() != null ? TenantContext.getUserType() : "unknown";
        String role = TenantContext.getRole();
        Long orgId = TenantContext.getTenantId();

        String ipAddress = "";
        String userAgent = "";
        String port = "8681";

        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs != null) {
            HttpServletRequest request = attrs.getRequest();
            ipAddress = getClientIp(request);
            userAgent = request.getHeader("User-Agent");
            int serverPort = request.getServerPort();
            port = String.valueOf(serverPort);
        }

        logService.recordOperationLog(
                operatorId, operatorName, operatorType,
                opLog.action(), opLog.module(),
                opLog.targetType(), null, null,
                null, null, null,
                ipAddress, userAgent, result,
                errorMessage, (int) durationMs, orgId, port);
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
