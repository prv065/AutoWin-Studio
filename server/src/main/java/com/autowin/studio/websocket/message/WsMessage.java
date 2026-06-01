package com.autowin.studio.websocket.message;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class WsMessage {

    private String type;
    private Object data;
    private String requestId;
    private Long timestamp;

    public static WsMessage of(String type, Object data) {
        return WsMessage.builder()
                .type(type)
                .data(data)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    public static WsMessage of(String type, Object data, String requestId) {
        return WsMessage.builder()
                .type(type)
                .data(data)
                .requestId(requestId)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    public static final class Types {
        public static final String SYSTEM_CONNECTED = "system.connected";
        public static final String SYSTEM_ERROR = "system.error";
        public static final String SYSTEM_FORCE_LOGOUT = "system.force_logout";
        public static final String SYSTEM_PONG = "system.pong";

        public static final String HEARTBEAT_PING = "heartbeat.ping";
        public static final String HEARTBEAT_PONG = "heartbeat.pong";

        public static final String POLICY_UPDATE = "policy.update";
        public static final String POLICY_FORCE_REFRESH = "policy.force_refresh";

        public static final String NOTIFICATION_NEW = "notification.new";
        public static final String NOTIFICATION_READ = "notification.read";

        public static final String DEVICE_STATUS_CHANGE = "device.status_change";
        public static final String DEVICE_KICK = "device.kick";

        public static final String ALERT_TRIGGER = "alert.trigger";
        public static final String ALERT_RECOVER = "alert.recover";

        private Types() {}
    }
}
