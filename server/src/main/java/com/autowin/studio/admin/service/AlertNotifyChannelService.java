package com.autowin.studio.admin.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertNotifyChannelService {

    private final JavaMailSender mailSender;
    private final ObjectMapper objectMapper;

    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public void sendEmail(String to, String subject, String content) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(content);
            mailSender.send(message);
            log.info("Alert email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send alert email to {}: {}", to, e.getMessage());
        }
    }

    public void sendEmailBatch(List<String> recipients, String subject, String content) {
        for (String to : recipients) {
            sendEmail(to, subject, content);
        }
    }

    public void sendDingTalk(String webhook, String title, String text, List<String> atMobiles) {
        try {
            Map<String, Object> body = new HashMap<>();
            Map<String, Object> markdown = new HashMap<>();
            markdown.put("title", title);
            markdown.put("text", "### " + title + "\n\n" + text);
            body.put("msgtype", "markdown");
            body.put("markdown", markdown);

            if (atMobiles != null && !atMobiles.isEmpty()) {
                Map<String, Object> at = new HashMap<>();
                at.put("atMobiles", atMobiles);
                at.put("isAtAll", false);
                body.put("at", at);
            }

            String json = objectMapper.writeValueAsString(body);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(webhook))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .timeout(Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
            log.info("DingTalk alert sent, response: {}", response.body());
        } catch (Exception e) {
            log.error("Failed to send DingTalk alert: {}", e.getMessage());
        }
    }

    public void sendWeCom(String webhook, String title, String content) {
        try {
            Map<String, Object> body = new HashMap<>();
            Map<String, Object> markdown = new HashMap<>();
            markdown.put("content", "### " + title + "\n\n" + content);
            body.put("msgtype", "markdown");
            body.put("markdown", markdown);

            String json = objectMapper.writeValueAsString(body);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(webhook))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .timeout(Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
            log.info("WeCom alert sent, response: {}", response.body());
        } catch (Exception e) {
            log.error("Failed to send WeCom alert: {}", e.getMessage());
        }
    }

    public void sendWebhook(String url, Map<String, Object> payload) {
        try {
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .timeout(Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
            log.info("Webhook alert sent, response status: {}", response.statusCode());
        } catch (Exception e) {
            log.error("Failed to send webhook alert: {}", e.getMessage());
        }
    }
}
