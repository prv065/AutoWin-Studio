package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import io.minio.*;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.InputStream;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class MinioService {

    private final MinioClient minioClient;

    @Value("${autowin.minio.bucket:autowin-studio}")
    private String defaultBucket;

    @PostConstruct
    public void init() {
        try {
            boolean found = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(defaultBucket).build());
            if (!found) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(defaultBucket).build());
                log.info("Created MinIO bucket: {}", defaultBucket);
            }
        } catch (Exception e) {
            log.warn("MinIO bucket init failed: {}", e.getMessage());
        }
    }

    public String uploadFile(String bucket, String objectName, MultipartFile file) {
        try {
            String bucketName = bucket != null ? bucket : defaultBucket;
            ensureBucket(bucketName);

            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName)
                    .object(objectName)
                    .stream(file.getInputStream(), file.getSize(), -1)
                    .contentType(file.getContentType())
                    .build());

            return objectName;
        } catch (Exception e) {
            log.error("Upload file failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "文件上传失败: " + e.getMessage());
        }
    }

    public String uploadFile(String bucket, String objectName, InputStream stream, long size, String contentType) {
        try {
            String bucketName = bucket != null ? bucket : defaultBucket;
            ensureBucket(bucketName);

            minioClient.putObject(PutObjectArgs.builder()
                    .bucket(bucketName)
                    .object(objectName)
                    .stream(stream, size, -1)
                    .contentType(contentType)
                    .build());

            return objectName;
        } catch (Exception e) {
            log.error("Upload file failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "文件上传失败: " + e.getMessage());
        }
    }

    public InputStream downloadFile(String bucket, String objectName) {
        try {
            String bucketName = bucket != null ? bucket : defaultBucket;
            return minioClient.getObject(GetObjectArgs.builder()
                    .bucket(bucketName)
                    .object(objectName)
                    .build());
        } catch (Exception e) {
            log.error("Download file failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.NOT_FOUND, "文件不存在或下载失败");
        }
    }

    public String getPresignedUrl(String bucket, String objectName, int expiryMinutes) {
        try {
            String bucketName = bucket != null ? bucket : defaultBucket;
            return minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.GET)
                    .bucket(bucketName)
                    .object(objectName)
                    .expiry(expiryMinutes > 0 ? expiryMinutes : 60, TimeUnit.MINUTES)
                    .build());
        } catch (Exception e) {
            log.error("Get presigned URL failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "获取文件URL失败");
        }
    }

    public void deleteFile(String bucket, String objectName) {
        try {
            String bucketName = bucket != null ? bucket : defaultBucket;
            minioClient.removeObject(RemoveObjectArgs.builder()
                    .bucket(bucketName)
                    .object(objectName)
                    .build());
        } catch (Exception e) {
            log.error("Delete file failed: {}", e.getMessage());
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "文件删除失败");
        }
    }

    private void ensureBucket(String bucketName) {
        try {
            boolean found = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(bucketName).build());
            if (!found) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(bucketName).build());
            }
        } catch (Exception e) {
            log.warn("Ensure bucket failed: {}", e.getMessage());
        }
    }
}
