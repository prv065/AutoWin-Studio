package com.autowin.studio.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EncryptionConfigResponse {

    private String keyId;
    private String aesKey;
    private String ivBase;
    private int randomPrefixLength;
}
