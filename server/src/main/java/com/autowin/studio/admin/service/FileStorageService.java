package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.dal.entity.FileStorage;
import com.autowin.studio.dal.mapper.FileStorageMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.autowin.studio.common.result.PageResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final FileStorageMapper fileStorageMapper;

    @Value("${autowin.data-dir:/data}")
    private String dataDir;

    @Value("${autowin.storage.max-file-size-mb:500}")
    private int maxFileSizeMb;

    public PageResult<FileStorage> listFiles(String category, String bucket, Long orgId,
                                              int page, int pageSize) {
        LambdaQueryWrapper<FileStorage> wrapper = new LambdaQueryWrapper<>();
        if (category != null && !category.isEmpty()) {
            wrapper.eq(FileStorage::getCategory, category);
        }
        if (bucket != null && !bucket.isEmpty()) {
            wrapper.eq(FileStorage::getBucket, bucket);
        }
        if (orgId != null) {
            wrapper.eq(FileStorage::getOrgId, orgId);
        }
        wrapper.orderByDesc(FileStorage::getCreatedAt);

        Page<FileStorage> result = fileStorageMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public FileStorage getFileById(Long id) {
        FileStorage file = fileStorageMapper.selectById(id);
        if (file == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "文件不存在");
        }
        return file;
    }

    public FileStorage getFileByPath(String relativePath) {
        return fileStorageMapper.selectOne(
                new LambdaQueryWrapper<FileStorage>().eq(FileStorage::getFilePath, relativePath));
    }

    @Transactional
    public FileStorage uploadFile(MultipartFile multipartFile, String category, String bucket,
                                  Long orgId, Long uploadedBy) throws IOException {
        if (multipartFile.getSize() > maxFileSizeMb * 1024L * 1024L) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "文件大小超过限制(" + maxFileSizeMb + "MB)");
        }

        String originalFilename = multipartFile.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String datePath = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
        String storedName = UUID.randomUUID().toString().replace("-", "") + extension;
        String relativePath = bucket + "/" + datePath + "/" + storedName;

        Path uploadDir = Paths.get(dataDir, "uploads", bucket, datePath);
        Files.createDirectories(uploadDir);

        Path filePath = uploadDir.resolve(storedName);
        multipartFile.transferTo(filePath.toFile());

        String fileHash = com.google.common.hash.Hashing.sha256()
                .hashBytes(Files.readAllBytes(filePath)).toString();

        FileStorage fileStorage = new FileStorage();
        fileStorage.setFileName(originalFilename != null ? originalFilename : storedName);
        fileStorage.setFilePath(relativePath);
        fileStorage.setFileUrl("/api/download/files/" + relativePath);
        fileStorage.setFileSize(multipartFile.getSize());
        fileStorage.setFileType(multipartFile.getContentType());
        fileStorage.setFileHash(fileHash);
        fileStorage.setBucket(bucket != null ? bucket : "default");
        fileStorage.setCategory(category != null ? category : "general");
        fileStorage.setOrgId(orgId);
        fileStorage.setUploadedBy(uploadedBy);
        fileStorage.setIsPublic(0);
        fileStorage.setDownloadCount(0);
        fileStorageMapper.insert(fileStorage);

        log.info("File uploaded: id={}, name={}, size={}, category={}", fileStorage.getId(),
                fileStorage.getFileName(), fileStorage.getFileSize(), fileStorage.getCategory());

        return fileStorage;
    }

    @Transactional
    public void deleteFile(Long id) {
        FileStorage file = getFileById(id);

        try {
            Path filePath = Paths.get(dataDir, "uploads", file.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.warn("Failed to delete physical file: path={}, error={}", file.getFilePath(), e.getMessage());
        }

        fileStorageMapper.deleteById(id);
    }

    @Transactional
    public FileStorage recordDownload(Long id) {
        FileStorage file = getFileById(id);
        file.setDownloadCount(file.getDownloadCount() != null ? file.getDownloadCount() + 1 : 1);
        fileStorageMapper.updateById(file);
        return file;
    }

    public Path getPhysicalFilePath(String relativePath) {
        return Paths.get(dataDir, "uploads", relativePath);
    }

    public List<FileStorage> getExpiredFiles() {
        return fileStorageMapper.selectList(
                new LambdaQueryWrapper<FileStorage>()
                        .isNotNull(FileStorage::getExpiresAt)
                        .lt(FileStorage::getExpiresAt, LocalDateTime.now()));
    }

    @Transactional
    public int cleanupExpiredFiles() {
        List<FileStorage> expired = getExpiredFiles();
        int count = 0;
        for (FileStorage file : expired) {
            try {
                deleteFile(file.getId());
                count++;
            } catch (Exception e) {
                log.warn("Failed to cleanup expired file: id={}, error={}", file.getId(), e.getMessage());
            }
        }
        if (count > 0) {
            log.info("Cleaned up {} expired files", count);
        }
        return count;
    }
}
