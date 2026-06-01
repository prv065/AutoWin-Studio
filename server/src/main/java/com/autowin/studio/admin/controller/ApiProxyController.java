package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.ProxyRouteService;
import com.autowin.studio.dal.entity.ProxyRoute;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.Enumeration;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/proxy")
@RequiredArgsConstructor
public class ApiProxyController {

    private final ProxyRouteService proxyRouteService;
    private final ObjectMapper objectMapper;

    private final RestTemplate restTemplate = new RestTemplate();

    @RequestMapping("/**")
    @PreAuthorize("isAuthenticated()")
    public void proxyRequest(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String requestPath = request.getRequestURI();
        String pathAfterPrefix = requestPath.substring("/api/proxy".length());

        ProxyRoute route = proxyRouteService.findMatchingRoute("/api/proxy" + pathAfterPrefix);
        if (route == null) {
            response.setStatus(HttpStatus.NOT_FOUND.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            objectMapper.writeValue(response.getWriter(),
                    Map.of("code", 404, "message", "未找到匹配的代理路由"));
            return;
        }

        String targetPath = pathAfterPrefix;
        if (route.getStripPrefix() == 1) {
            String pattern = route.getMatchPattern();
            if (pattern.endsWith("/*")) {
                String prefix = pattern.substring(0, pattern.length() - 2);
                String routePrefix = prefix.substring(prefix.lastIndexOf("/api/proxy"));
                if (pathAfterPrefix.startsWith(routePrefix.substring("/api/proxy".length()))) {
                    targetPath = pathAfterPrefix.substring(routePrefix.substring("/api/proxy".length()).length());
                }
            }
        }

        String targetUrl = route.getTargetUrl().replaceAll("/+$", "") + targetPath;
        String queryString = request.getQueryString();
        if (queryString != null && !queryString.isEmpty()) {
            targetUrl += "?" + queryString;
        }

        try {
            HttpMethod method = HttpMethod.valueOf(request.getMethod());
            HttpHeaders headers = new HttpHeaders();

            Enumeration<String> headerNames = request.getHeaderNames();
            while (headerNames.hasMoreElements()) {
                String name = headerNames.nextElement();
                if (name.equalsIgnoreCase("host") || name.equalsIgnoreCase("content-length")) continue;
                headers.set(name, request.getHeader(name));
            }

            if (route.getExtraHeaders() != null && !route.getExtraHeaders().isEmpty()) {
                try {
                    Map<String, String> extraHeaders = objectMapper.readValue(route.getExtraHeaders(), Map.class);
                    extraHeaders.forEach(headers::set);
                } catch (Exception e) {
                    log.warn("Failed to parse extra headers: {}", e.getMessage());
                }
            }

            headers.set("X-Proxy-Source", "autowin-gateway");

            if ("none".equals(route.getAuthMode())) {
                headers.remove("Authorization");
            }

            byte[] body = null;
            if (method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.PATCH) {
                body = request.getInputStream().readAllBytes();
            }

            HttpEntity<byte[]> entity = new HttpEntity<>(body, headers);

            int retryCount = route.getRetryCount() != null ? route.getRetryCount() : 0;
            ResponseEntity<byte[]> proxyResponse = null;
            Exception lastException = null;

            for (int attempt = 0; attempt <= retryCount; attempt++) {
                try {
                    proxyResponse = restTemplate.exchange(URI.create(targetUrl), method, entity, byte[].class);
                    lastException = null;
                    break;
                } catch (Exception e) {
                    lastException = e;
                    if (attempt < retryCount) {
                        log.debug("Proxy retry {}/{} for {}", attempt + 1, retryCount, targetUrl);
                    }
                }
            }

            if (lastException != null) {
                log.error("Proxy request failed after {} retries: {}", retryCount, targetUrl, lastException);
                response.setStatus(HttpStatus.BAD_GATEWAY.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                objectMapper.writeValue(response.getWriter(),
                        Map.of("code", 502, "message", "代理请求失败: " + lastException.getMessage()));
                return;
            }

            if (proxyResponse != null) {
                response.setStatus(proxyResponse.getStatusCode().value());
                proxyResponse.getHeaders().forEach((name, values) -> {
                    for (String value : values) {
                        response.addHeader(name, value);
                    }
                });
                if (proxyResponse.getBody() != null) {
                    response.getOutputStream().write(proxyResponse.getBody());
                }
            }

            log.debug("Proxy: {} {} -> {} [{}]", method, requestPath, targetUrl,
                    proxyResponse != null ? proxyResponse.getStatusCode() : "N/A");

        } catch (Exception e) {
            log.error("Proxy error: {} -> {}", requestPath, targetUrl, e);
            response.setStatus(HttpStatus.INTERNAL_SERVER_ERROR.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            objectMapper.writeValue(response.getWriter(),
                    Map.of("code", 500, "message", "代理请求异常: " + e.getMessage()));
        }
    }
}
