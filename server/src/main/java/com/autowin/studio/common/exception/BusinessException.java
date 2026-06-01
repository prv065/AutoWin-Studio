package com.autowin.studio.common.exception;

import com.autowin.studio.common.result.ErrorCode;
import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {

    private final int code;
    private final String bizCode;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.code = errorCode.getCode();
        this.bizCode = errorCode.getBizCode();
    }

    public BusinessException(ErrorCode errorCode, String message) {
        super(message);
        this.code = errorCode.getCode();
        this.bizCode = errorCode.getBizCode();
    }

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
        this.bizCode = null;
    }

    public BusinessException(int code, String bizCode, String message) {
        super(message);
        this.code = code;
        this.bizCode = bizCode;
    }
}
