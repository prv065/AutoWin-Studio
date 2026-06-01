package com.autowin.studio.license;

import java.io.*;
import java.nio.file.*;
import java.security.KeyPair;
import java.time.*;
import java.time.format.*;
import java.util.*;

public class LicenseTool {

    private static final String VERSION = "1.3.0";
    private static final Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        if (args.length > 0) {
            runCommand(args);
            return;
        }
        interactiveMenu();
    }

    private static void interactiveMenu() {
        while (true) {
            System.out.println();
            System.out.println("================================================");
            System.out.println("     AutoWin Studio v" + VERSION + " License 工具");
            System.out.println("================================================");
            System.out.println("  1. 生成 RSA 密钥对");
            System.out.println("  2. 生成 License 文件");
            System.out.println("  3. 验证 License 文件");
            System.out.println("  4. 查看 License 信息");
            System.out.println("  0. 退出");
            System.out.println("================================================");
            System.out.print("请选择操作 [0-4]: ");

            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1" -> generateKeyPairInteractive();
                case "2" -> generateLicenseInteractive();
                case "3" -> verifyLicenseInteractive();
                case "4" -> viewLicenseInteractive();
                case "0" -> {
                    System.out.println("再见！");
                    return;
                }
                default -> System.out.println("[错误] 无效选择");
            }
        }
    }

    private static void runCommand(String[] args) {
        try {
            String cmd = args[0];
            switch (cmd) {
                case "gen-keys" -> {
                    String dir = args.length > 1 ? args[1] : "license-keys";
                    KeyPair kp = LicenseGenerator.generateKeyPair();
                    LicenseGenerator.saveKeyPair(kp, dir);
                }
                case "gen-license" -> generateLicenseFromArgs(args);
                case "verify" -> {
                    if (args.length < 3) {
                        System.err.println("用法: LicenseTool verify <license.lic> <public.key目录>");
                        return;
                    }
                    byte[] licData = Base64.getDecoder().decode(Files.readAllBytes(Paths.get(args[1])));
                    KeyPair kp = LicenseGenerator.loadKeyPair(args[2]);
                    boolean valid = LicenseGenerator.verifyLicense(kp.getPublic(), licData);
                    System.out.println(valid ? "[OK] License 验证通过" : "[FAIL] License 验证失败");
                }
                case "info" -> {
                    if (args.length < 2) {
                        System.err.println("用法: LicenseTool info <license.lic>");
                        return;
                    }
                    byte[] licData = Base64.getDecoder().decode(Files.readAllBytes(Paths.get(args[1])));
                    LicenseGenerator.printLicenseInfo(licData);
                }
                default -> printUsage();
            }
        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }

    private static void printUsage() {
        System.out.println("AutoWin Studio License Tool v" + VERSION);
        System.out.println();
        System.out.println("命令行用法:");
        System.out.println("  LicenseTool gen-keys [输出目录]              生成RSA密钥对");
        System.out.println("  LicenseTool gen-license [选项...]            生成License文件");
        System.out.println("  LicenseTool verify <lic文件> <密钥目录>      验证License");
        System.out.println("  LicenseTool info <lic文件>                   查看License信息");
        System.out.println();
        System.out.println("gen-license 选项:");
        System.out.println("  --key-dir <目录>       密钥对目录 (默认: license-keys)");
        System.out.println("  --output <文件>        输出文件路径 (默认: license.lic)");
        System.out.println("  --subject <主题>       License主题 (默认: autowin-studio)");
        System.out.println("  --not-before <日期>    生效日期 YYYY-MM-DD (默认: 今天)");
        System.out.println("  --not-after <日期>     过期日期 YYYY-MM-DD (默认: 一年后)");
        System.out.println("  --days <天数>          有效天数 (覆盖--not-after)");
        System.out.println("  --permanent            永久License (2099-12-31)");
        System.out.println("  --machine-code <码>    绑定机器码");
        System.out.println("  --org-id <ID>          组织ID");
        System.out.println("  --org-name <名称>      组织名称");
        System.out.println("  --max-users <数量>     最大用户数 (默认: 100)");
        System.out.println("  --max-devices <数量>   最大设备数 (默认: 500)");
        System.out.println("  --description <描述>   描述信息");
    }

    private static void generateKeyPairInteractive() {
        try {
            System.out.print("密钥对输出目录 [license-keys]: ");
            String dir = scanner.nextLine().trim();
            if (dir.isEmpty()) dir = "license-keys";

            KeyPair kp = LicenseGenerator.generateKeyPair();
            LicenseGenerator.saveKeyPair(kp, dir);
        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }

    private static void generateLicenseInteractive() {
        try {
            System.out.print("密钥对目录 [license-keys]: ");
            String keyDir = scanner.nextLine().trim();
            if (keyDir.isEmpty()) keyDir = "license-keys";

            if (!Files.exists(Paths.get(keyDir, "private.key"))) {
                System.out.println("[提示] 未找到密钥对，将先生成...");
                KeyPair kp = LicenseGenerator.generateKeyPair();
                LicenseGenerator.saveKeyPair(kp, keyDir);
            }

            LicenseGenerator.LicenseParams params = new LicenseGenerator.LicenseParams();

            System.out.print("License主题 [autowin-studio]: ");
            String subject = scanner.nextLine().trim();
            if (!subject.isEmpty()) params.subject = subject;

            System.out.print("是否永久License? (y/N): ");
            String perm = scanner.nextLine().trim().toLowerCase();
            if ("y".equals(perm) || "yes".equals(perm)) {
                params.notAfter = LocalDate.of(2099, 12, 31);
            } else {
                System.out.print("有效天数 [365]: ");
                String days = scanner.nextLine().trim();
                int d = days.isEmpty() ? 365 : Integer.parseInt(days);
                params.notAfter = LocalDate.now().plusDays(d);
            }

            System.out.print("绑定机器码 (留空不绑定): ");
            String mc = scanner.nextLine().trim();
            if (!mc.isEmpty()) params.machineCode = mc;

            System.out.print("组织ID (留空跳过): ");
            String orgId = scanner.nextLine().trim();
            if (!orgId.isEmpty()) params.orgId = Long.parseLong(orgId);

            System.out.print("组织名称 (留空跳过): ");
            String orgName = scanner.nextLine().trim();
            if (!orgName.isEmpty()) params.orgName = orgName;

            System.out.print("最大用户数 [100]: ");
            String maxUsers = scanner.nextLine().trim();
            if (!maxUsers.isEmpty()) params.maxUsers = Integer.parseInt(maxUsers);

            System.out.print("最大设备数 [500]: ");
            String maxDevices = scanner.nextLine().trim();
            if (!maxDevices.isEmpty()) params.maxDevices = Integer.parseInt(maxDevices);

            System.out.print("描述信息 [AutoWin Studio License]: ");
            String desc = scanner.nextLine().trim();
            if (!desc.isEmpty()) params.description = desc;

            System.out.print("输出文件路径 [license.lic]: ");
            String output = scanner.nextLine().trim();
            if (output.isEmpty()) output = "license.lic";

            KeyPair kp = LicenseGenerator.loadKeyPair(keyDir);
            byte[] licData = LicenseGenerator.generateLicense(kp, params);
            LicenseGenerator.saveLicense(licData, output);
            LicenseGenerator.printLicenseInfo(licData);

            boolean valid = LicenseGenerator.verifyLicense(kp.getPublic(), licData);
            System.out.println("[验证] License 自验证: " + (valid ? "通过" : "失败"));

        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }

    private static void verifyLicenseInteractive() {
        try {
            System.out.print("License 文件路径: ");
            String licFile = scanner.nextLine().trim();
            System.out.print("公钥目录 [license-keys]: ");
            String keyDir = scanner.nextLine().trim();
            if (keyDir.isEmpty()) keyDir = "license-keys";

            byte[] licData = Base64.getDecoder().decode(Files.readAllBytes(Paths.get(licFile)));
            KeyPair kp = LicenseGenerator.loadKeyPair(keyDir);
            boolean valid = LicenseGenerator.verifyLicense(kp.getPublic(), licData);
            System.out.println(valid ? "[OK] License 验证通过" : "[FAIL] License 验证失败");
        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }

    private static void viewLicenseInteractive() {
        try {
            System.out.print("License 文件路径: ");
            String licFile = scanner.nextLine().trim();
            byte[] licData = Base64.getDecoder().decode(Files.readAllBytes(Paths.get(licFile)));
            LicenseGenerator.printLicenseInfo(licData);
        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }

    private static void generateLicenseFromArgs(String[] args) {
        try {
            String keyDir = "license-keys";
            String output = "license.lic";
            LicenseGenerator.LicenseParams params = new LicenseGenerator.LicenseParams();

            for (int i = 1; i < args.length; i++) {
                switch (args[i]) {
                    case "--key-dir" -> keyDir = args[++i];
                    case "--output" -> output = args[++i];
                    case "--subject" -> params.subject = args[++i];
                    case "--not-before" -> params.notBefore = LocalDate.parse(args[++i]);
                    case "--not-after" -> params.notAfter = LocalDate.parse(args[++i]);
                    case "--days" -> params.notAfter = LocalDate.now().plusDays(Integer.parseInt(args[++i]));
                    case "--permanent" -> params.notAfter = LocalDate.of(2099, 12, 31);
                    case "--machine-code" -> params.machineCode = args[++i];
                    case "--org-id" -> params.orgId = Long.parseLong(args[++i]);
                    case "--org-name" -> params.orgName = args[++i];
                    case "--max-users" -> params.maxUsers = Integer.parseInt(args[++i]);
                    case "--max-devices" -> params.maxDevices = Integer.parseInt(args[++i]);
                    case "--description" -> params.description = args[++i];
                }
            }

            if (!Files.exists(Paths.get(keyDir, "private.key"))) {
                System.out.println("[提示] 未找到密钥对，先生成...");
                KeyPair kp = LicenseGenerator.generateKeyPair();
                LicenseGenerator.saveKeyPair(kp, keyDir);
            }

            KeyPair kp = LicenseGenerator.loadKeyPair(keyDir);
            byte[] licData = LicenseGenerator.generateLicense(kp, params);
            LicenseGenerator.saveLicense(licData, output);
        } catch (Exception e) {
            System.err.println("[错误] " + e.getMessage());
        }
    }
}
