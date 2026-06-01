package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.FileStorageService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.FileStorage;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.file.Path;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FileStorageController {

    private final FileStorageService fileStorageService;

    @Value("${autowin.data-dir:/data}")
    private String dataDir;

    @GetMapping("/admin/files")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<FileStorage>> listFiles(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String bucket,
            @RequestParam(required = false) Long orgId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(fileStorageService.listFiles(category, bucket, orgId, page, pageSize));
    }

    @GetMapping("/admin/files/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<FileStorage> getFile(@PathVariable Long id) {
        return R.ok(fileStorageService.getFileById(id));
    }

    @PostMapping("/admin/files/upload")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "upload_file", module = "file", targetType = "file")
    public R<FileStorage> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false, defaultValue = "general") String category,
            @RequestParam(required = false, defaultValue = "default") String bucket,
            @RequestParam(required = false) Long orgId) throws Exception {
        Long userId = com.autowin.studio.security.context.TenantContext.getUserId();
        return R.ok(fileStorageService.uploadFile(file, category, bucket, orgId, userId));
    }

    @DeleteMapping("/admin/files/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "delete_file", module = "file", targetType = "file")
    public R<Void> deleteFile(@PathVariable Long id) {
        fileStorageService.deleteFile(id);
        return R.ok();
    }

    @GetMapping("/download/files/**")
    public ResponseEntity<Resource> downloadFile(HttpServletRequest request) {
        try {
            String fullPath = request.getRequestURI();
            String relativePath = fullPath.substring(fullPath.indexOf("/download/files/") + "/download/files/".length());

            FileStorage file = fileStorageService.getFileByPath(relativePath);
            if (file == null) {
                return ResponseEntity.notFound().build();
            }

            fileStorageService.recordDownload(file.getId());

            Path filePath = fileStorageService.getPhysicalFilePath(relativePath);
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + file.getFileName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
