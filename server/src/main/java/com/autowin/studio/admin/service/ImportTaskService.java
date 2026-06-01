package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.ImportTask;
import com.autowin.studio.dal.mapper.ImportTaskMapper;
import com.autowin.studio.dal.mapper.UserMapper;
import com.autowin.studio.dal.entity.User;
import com.autowin.studio.security.util.PasswordUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImportTaskService {

    private final ImportTaskMapper importTaskMapper;
    private final UserMapper userMapper;
    private final PasswordUtil passwordUtil;

    public PageResult<ImportTask> listTasks(Long orgId, String status, int page, int pageSize) {
        LambdaQueryWrapper<ImportTask> wrapper = new LambdaQueryWrapper<>();
        if (orgId != null) {
            wrapper.eq(ImportTask::getOrgId, orgId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ImportTask::getStatus, status);
        }
        wrapper.orderByDesc(ImportTask::getCreatedAt);

        Page<ImportTask> result = importTaskMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public ImportTask getTaskById(Long id) {
        ImportTask task = importTaskMapper.selectById(id);
        if (task == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "导入任务不存在");
        }
        return task;
    }

    @Transactional
    public ImportTask createImportTask(MultipartFile file, Long orgId, Long createdBy, String createdByType) throws IOException {
        String taskId = "IMP-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"))
                + "-" + String.format("%04d", ThreadLocalRandom.current().nextInt(10000));

        Path dir = Paths.get(System.getProperty("autowin.data.dir", "/data"), "imports");
        if (!Files.exists(dir)) {
            Files.createDirectories(dir);
        }

        String fileName = taskId + "_" + file.getOriginalFilename();
        Path filePath = dir.resolve(fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        int totalRows = countExcelRows(filePath);

        ImportTask task = new ImportTask();
        task.setTaskId(taskId);
        task.setFileName(file.getOriginalFilename());
        task.setFilePath(filePath.toString());
        task.setTotalRows(totalRows);
        task.setSuccessCount(0);
        task.setFailCount(0);
        task.setSkipCount(0);
        task.setStatus("pending");
        task.setCreatedBy(createdBy);
        task.setCreatedByType(createdByType != null ? createdByType : "sysadmin");
        task.setOrgId(orgId);

        importTaskMapper.insert(task);
        return task;
    }

    @Transactional
    public ImportTask executeImportTask(Long id) {
        ImportTask task = getTaskById(id);
        if (!"pending".equals(task.getStatus())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "任务不在待执行状态");
        }

        task.setStatus("processing");
        task.setStartedAt(LocalDateTime.now());
        importTaskMapper.updateById(task);

        int successCount = 0;
        int failCount = 0;
        int skipCount = 0;
        List<String> errors = new ArrayList<>();

        try (InputStream is = Files.newInputStream(Paths.get(task.getFilePath()));
             Workbook workbook = new XSSFWorkbook(is)) {

            Sheet sheet = workbook.getSheetAt(0);
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                try {
                    String username = getCellStringValue(row.getCell(0));
                    String displayName = getCellStringValue(row.getCell(1));
                    String email = getCellStringValue(row.getCell(2));
                    String phone = getCellStringValue(row.getCell(3));
                    String role = getCellStringValue(row.getCell(4));

                    if (username == null || username.isEmpty()) {
                        skipCount++;
                        errors.add("行" + (i + 1) + ": 用户名为空，跳过");
                        continue;
                    }

                    Long existCount = userMapper.selectCount(
                            new LambdaQueryWrapper<User>()
                                    .eq(User::getOrgId, task.getOrgId())
                                    .eq(User::getUsername, username));
                    if (existCount > 0) {
                        skipCount++;
                        errors.add("行" + (i + 1) + ": 用户名" + username + "已存在，跳过");
                        continue;
                    }

                    String salt = passwordUtil.generateSalt();
                    String defaultPwd = "Aa@123456";
                    String hash = passwordUtil.hashPassword(defaultPwd, salt);

                    User user = new User();
                    user.setOrgId(task.getOrgId());
                    user.setTeamId(0L);
                    user.setUsername(username);
                    user.setPasswordHash(hash);
                    user.setPasswordSalt(salt);
                    user.setDisplayName(displayName != null && !displayName.isEmpty() ? displayName : username);
                    user.setEmail(email);
                    user.setPhone(phone);
                    user.setRole(role != null && !role.isEmpty() ? role : "operator");
                    user.setMaxDevices(3);
                    user.setStatus(1);
                    user.setPasswordChangedAt(LocalDateTime.now());
                    userMapper.insert(user);
                    successCount++;
                } catch (Exception e) {
                    failCount++;
                    errors.add("行" + (i + 1) + ": " + e.getMessage());
                }
            }
        } catch (Exception e) {
            log.error("Import task {} failed", task.getTaskId(), e);
            task.setStatus("failed");
            task.setErrorSummary(e.getMessage());
            task.setCompletedAt(LocalDateTime.now());
            importTaskMapper.updateById(task);
            return task;
        }

        task.setSuccessCount(successCount);
        task.setFailCount(failCount);
        task.setSkipCount(skipCount);
        task.setStatus("completed");
        task.setCompletedAt(LocalDateTime.now());

        if (!errors.isEmpty()) {
            task.setErrorSummary(String.join("\n", errors.subList(0, Math.min(50, errors.size()))));
        }

        importTaskMapper.updateById(task);
        return task;
    }

    private int countExcelRows(Path filePath) throws IOException {
        try (InputStream is = Files.newInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(is)) {
            Sheet sheet = workbook.getSheetAt(0);
            return sheet.getLastRowNum();
        }
    }

    private String getCellStringValue(Cell cell) {
        if (cell == null) return null;
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> null;
        };
    }
}
