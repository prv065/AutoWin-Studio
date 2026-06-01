package com.autowin.studio.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientLoginResponse {

    private String accessToken;
    private String refreshToken;
    private long tokenExpiresIn;
    private UserInfo userInfo;
    private PolicyData policy;
    private String serverTime;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long userId;
        private String username;
        private String displayName;
        private String role;
        private Long orgId;
        private String orgName;
        private String email;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PolicyData {
        private boolean hasPolicy;
        private Long policyId;
        private String policyName;
        private Integer version;
        private List<FeatureItem> features;
        private PolicySettings settings;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FeatureItem {
        private String id;
        private String name;
        private boolean enabled;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PolicySettings {
        private boolean keepAlive;
        private int heartbeatInterval;
        private int maxOfflineMinutes;
        private int policyRefreshInterval;
    }
}
