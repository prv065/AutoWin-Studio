package com.autowin.studio.license;

import javax.crypto.Cipher;
import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.security.spec.*;
import java.time.*;
import java.time.format.*;
import java.util.*;

public class LicenseGenerator {

    private static final String RSA_ALGORITHM = "RSA";
    private static final int RSA_KEY_SIZE = 2048;
    private static final String LICENSE_HEADER = "AWS-LIC-V1";

    public static KeyPair generateKeyPair() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance(RSA_ALGORITHM);
        generator.initialize(RSA_KEY_SIZE, new SecureRandom());
        return generator.generateKeyPair();
    }

    public static void saveKeyPair(KeyPair keyPair, String dir) throws Exception {
        Files.createDirectories(Paths.get(dir));

        byte[] pubBytes = keyPair.getPublic().getEncoded();
        Files.write(Paths.get(dir, "public.key"), pubBytes);

        byte[] privBytes = keyPair.getPrivate().getEncoded();
        Files.write(Paths.get(dir, "private.key"), privBytes);

        String pubB64 = Base64.getEncoder().encodeToString(pubBytes);
        Files.write(Paths.get(dir, "public.key.b64"), pubB64.getBytes());

        String privB64 = Base64.getEncoder().encodeToString(privBytes);
        Files.write(Paths.get(dir, "private.key.b64"), privB64.getBytes());

        System.out.println("[OK] RSA-2048 密钥对已生成:");
        System.out.println("  公钥: " + Paths.get(dir, "public.key").toAbsolutePath());
        System.out.println("  私钥: " + Paths.get(dir, "private.key").toAbsolutePath());
    }

    public static KeyPair loadKeyPair(String dir) throws Exception {
        byte[] pubBytes = Files.readAllBytes(Paths.get(dir, "public.key"));
        byte[] privBytes = Files.readAllBytes(Paths.get(dir, "private.key"));

        X509EncodedKeySpec pubSpec = new X509EncodedKeySpec(pubBytes);
        PKCS8EncodedKeySpec privSpec = new PKCS8EncodedKeySpec(privBytes);

        KeyFactory factory = KeyFactory.getInstance(RSA_ALGORITHM);
        return new KeyPair(factory.generatePublic(pubSpec), factory.generatePrivate(privSpec));
    }

    public static byte[] generateLicense(KeyPair keyPair, LicenseParams params) throws Exception {
        StringBuilder sb = new StringBuilder();
        sb.append(LICENSE_HEADER).append("\n");
        sb.append("subject=").append(params.subject).append("\n");
        sb.append("issued=").append(LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)).append("\n");
        sb.append("notBefore=").append(params.notBefore.format(DateTimeFormatter.ISO_LOCAL_DATE)).append("\n");
        sb.append("notAfter=").append(params.notAfter.format(DateTimeFormatter.ISO_LOCAL_DATE)).append("\n");
        sb.append("consumerType=").append(params.consumerType).append("\n");
        sb.append("consumerAmount=").append(params.consumerAmount).append("\n");
        sb.append("description=").append(params.description).append("\n");
        sb.append("machineCode=").append(params.machineCode != null ? params.machineCode : "").append("\n");
        sb.append("orgId=").append(params.orgId != null ? params.orgId : "").append("\n");
        sb.append("orgName=").append(params.orgName != null ? params.orgName : "").append("\n");
        sb.append("maxUsers=").append(params.maxUsers).append("\n");
        sb.append("maxDevices=").append(params.maxDevices).append("\n");
        sb.append("extra=").append(params.extra != null ? params.extra : "").append("\n");

        String content = sb.toString();
        byte[] contentBytes = content.getBytes("UTF-8");

        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initSign(keyPair.getPrivate());
        signature.update(contentBytes);
        byte[] signBytes = signature.sign();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        DataOutputStream dos = new DataOutputStream(baos);
        dos.writeUTF(content);
        dos.writeInt(signBytes.length);
        dos.write(signBytes);
        dos.flush();

        return baos.toByteArray();
    }

    public static void saveLicense(byte[] licenseData, String filePath) throws Exception {
        Files.createDirectories(Paths.get(filePath).getParent());
        String b64 = Base64.getEncoder().encodeToString(licenseData);
        Files.write(Paths.get(filePath), b64.getBytes("UTF-8"));
        System.out.println("[OK] License 文件已生成: " + Paths.get(filePath).toAbsolutePath());
    }

    public static boolean verifyLicense(PublicKey publicKey, byte[] licenseData) throws Exception {
        DataInputStream dis = new DataInputStream(new ByteArrayInputStream(licenseData));
        String content = dis.readUTF();
        int signLen = dis.readInt();
        byte[] signBytes = new byte[signLen];
        dis.readFully(signBytes);

        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(publicKey);
        signature.update(content.getBytes("UTF-8"));
        return signature.verify(signBytes);
    }

    public static void printLicenseInfo(byte[] licenseData) throws Exception {
        DataInputStream dis = new DataInputStream(new ByteArrayInputStream(licenseData));
        String content = dis.readUTF();

        System.out.println("\n========== License 信息 ==========");
        for (String line : content.split("\n")) {
            System.out.println("  " + line);
        }
        System.out.println("==================================\n");
    }

    public static class LicenseParams {
        public String subject = "autowin-studio";
        public LocalDate notBefore = LocalDate.now();
        public LocalDate notAfter = LocalDate.now().plusYears(1);
        public String consumerType = "user";
        public int consumerAmount = 1;
        public String description = "AutoWin Studio License";
        public String machineCode;
        public Long orgId;
        public String orgName;
        public int maxUsers = 100;
        public int maxDevices = 500;
        public String extra;
    }
}
