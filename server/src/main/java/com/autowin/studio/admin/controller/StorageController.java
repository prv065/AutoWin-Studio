package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.MinioService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class StorageController {

    private final MinioService minioService;

    @PostMapping("/admin/storage/upload")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "upload_file", module = "storage", targetType = "file")
    public R<Map<String, String>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String bucket,
            @RequestParam(required = false) String path) {
        String objectName = (path != null ? path + "/" : "") + UUID.randomUUID() + "_" + file.getOriginalFilename();
        String result = minioService.uploadFile(bucket, objectName, file);
        return R.ok(Map.of("objectName", result, "fileName", file.getOriginalFilename(),
                "size", String.valueOf(file.getSize())));
    }

    @GetMapping("/admin/storage/download")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, String>> getDownloadUrl(
            @RequestParam String objectName,
            @RequestParam(required = false) String bucket,
            @RequestParam(defaultValue = "60") int expiryMinutes) {
        String url = minioService.getPresignedUrl(bucket, objectName, expiryMinutes);
        return R.ok(Map.of("url", url));
    }

    @DeleteMapping("/admin/storage/delete")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_file", module = "storage", targetType = "file")
    public R<Void> deleteFile(
            @RequestParam String objectName,
            @RequestParam(required = false) String bucket) {
        minioService.deleteFile(bucket, objectName);
        return R.ok();
    }

    @GetMapping("/download/{bucket}/{objectName}")
    public org.springframework.http.ResponseEntity<InputStream> downloadPublicFile(
            @PathVariable String bucket,
            @PathVariable String objectName) {
        InputStream stream = minioService.downloadFile(bucket, objectName);
        return org.springframework.http.ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(stream);
    }
}
