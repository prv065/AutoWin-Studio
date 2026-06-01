package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.ImportTaskService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.ImportTask;
import com.autowin.studio.security.aspect.OpLog;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/import-tasks")
@RequiredArgsConstructor
public class ImportTaskController {

    private final ImportTaskService importTaskService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<ImportTask>> listTasks(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(importTaskService.listTasks(orgId, status, page, pageSize));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<ImportTask> getTask(@PathVariable Long id) {
        return R.ok(importTaskService.getTaskById(id));
    }

    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_import_task", module = "import", targetType = "import_task")
    public R<ImportTask> uploadImportFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam Long orgId) throws Exception {
        Long createdBy = TenantContext.getUserId();
        String createdByType = TenantContext.getUserType();
        return R.ok(importTaskService.createImportTask(file, orgId, createdBy, createdByType));
    }

    @PostMapping("/{id}/execute")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "execute_import_task", module = "import", targetType = "import_task")
    public R<ImportTask> executeTask(@PathVariable Long id) {
        return R.ok(importTaskService.executeImportTask(id));
    }
}
