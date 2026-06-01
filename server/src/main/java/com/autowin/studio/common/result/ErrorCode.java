package com.autowin.studio.common.result;

import lombok.Getter;

@Getter
public enum ErrorCode {

    SUCCESS(0, "success"),

    BAD_REQUEST(400001, "请求参数错误"),
    UNAUTHORIZED(401001, "未认证"),
    FORBIDDEN(403001, "无权限访问"),
    NOT_FOUND(404001, "资源不存在"),
    CONFLICT(409001, "资源冲突"),
    TOO_MANY_REQUESTS(429001, "请求频率超限"),
    INTERNAL_ERROR(500001, "服务器内部错误"),
    STORAGE_FULL(507001, "磁盘空间不足"),
    SERVICE_UNAVAILABLE(503001, "服务不可用"),

    AUTH_BAD_CREDENTIALS(401, "用户名或密码错误", "AUTH_001"),
    AUTH_TOKEN_EXPIRED(401, "Token已过期", "AUTH_002"),
    AUTH_TOKEN_INVALID(401, "Token无效", "AUTH_003"),
    AUTH_ACCOUNT_DISABLED(401, "账户已被禁用", "AUTH_004"),
    AUTH_MAX_DEVICES(401, "已达到最大登录设备数", "AUTH_005"),
    AUTH_PASSWORD_EXPIRED(401, "密码已过期，请修改密码", "AUTH_006"),
    AUTH_ILLEGAL_DEVICE(401, "非法设备", "AUTH_007"),
    AUTH_LOGIN_BUSY(401, "登录请求繁忙，请稍后重试", "AUTH_008"),
    AUTH_ORG_DISABLED(403, "所属组织已被禁用", "AUTH_009"),
    AUTH_DEVICE_UNBOUND(401, "设备已解绑", "AUTH_010"),

    GROUP_NAME_DUPLICATE(409, "用户组名称重复", "GROUP_001"),

    VERSION_OFFLINE(410, "版本已下架", "VERSION_001"),
    VERSION_GRAY_MISS(403, "灰度未命中", "VERSION_002"),

    ORG_DEPTH_EXCEED(400, "组织深度超限", "ORG_001"),
    ORG_HAS_USERS(400, "组织下有用户，禁止删除", "ORG_002"),

    LICENSE_EXPIRED(403, "License已过期", "LIC_001"),
    LICENSE_INVALID(403, "License无效", "LIC_002"),
    LICENSE_NOT_FOUND(404, "License不存在", "LIC_003"),
    LICENSE_USERS_EXCEEDED(403, "License用户数超限", "LIC_004"),
    LICENSE_DEVICES_EXCEEDED(403, "License设备数超限", "LIC_005");

    private final int code;
    private final String message;
    private final String bizCode;

    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
        this.bizCode = null;
    }

    ErrorCode(int code, String message, String bizCode) {
        this.code = code;
        this.message = message;
        this.bizCode = bizCode;
    }
}
