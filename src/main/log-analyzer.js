const { exec, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { promisify } = require("util");
const execAsync = promisify(exec);

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

class LogAnalyzer {
  constructor() {
    this.isAnalyzing = false;
    this.analysisProgress = 0;
    this.currentLogFile = null;
    this.claudeCodePath = null;
    this.claudeCodeVersion = null;
    this.analysisHistory = [];
  }

  async checkClaudeCodeInstallation() {
    try {
      const { stdout } = await execAsync('where claude', { timeout: 5000 });
      this.claudeCodePath = stdout.trim().split('\n')[0];
      
      const versionOutput = await execAsync('claude --version', { timeout: 5000 });
      this.claudeCodeVersion = versionOutput.stdout.trim();
      
      return {
        installed: true,
        path: this.claudeCodePath,
        version: this.claudeCodeVersion,
        status: 'ready'
      };
    } catch (error) {
      return {
        installed: false,
        path: null,
        version: null,
        status: 'not_installed',
        error: error.message
      };
    }
  }

  async validateClaudeConfig() {
    try {
      const configPath = path.join(process.env.USERPROFILE || process.env.HOME, '.claude');
      
      if (!fs.existsSync(configPath)) {
        return {
          valid: false,
          error: '配置目录不存在',
          suggestion: '请运行 claude 命令进行初始化配置'
        };
      }

      const settingsPath = path.join(configPath, 'settings.json');
      if (!fs.existsSync(settingsPath)) {
        return {
          valid: false,
          error: '设置文件不存在',
          suggestion: '请运行 claude 命令完成初始化'
        };
      }

      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      
      return {
        valid: true,
        hasApiKey: !!settings.apiKey || !!process.env.ANTHROPIC_API_KEY,
        model: settings.model || 'claude-sonnet-4-20250514',
        maxTokens: settings.maxTokens || 4096,
        status: 'configured'
      };
    } catch (error) {
      return {
        valid: false,
        error: error.message,
        suggestion: '检查Claude Code配置文件'
      };
    }
  }

  async parseLogFile(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.zip') {
      return await this.parseZipFile(filePath);
    } else if (['.log', '.txt', '.json', '.xml'].includes(ext)) {
      return await this.parseTextFile(filePath);
    } else {
      throw new Error(`不支持的日志文件格式: ${ext}`);
    }
  }

  async parseZipFile(zipPath) {
    const zlib = require('zlib');
    
    try {
      const data = fs.readFileSync(zipPath);
      
      // 使用Node.js内置模块解析ZIP文件
      const logContents = await this.extractFilesFromZip(data, zipPath);
      
      if (logContents.length === 0) {
        throw new Error('ZIP文件中未找到日志文件');
      }

      return {
        type: 'zip',
        files: logContents,
        totalSize: logContents.reduce((sum, f) => sum + f.size, 0),
        fileCount: logContents.length
      };
    } catch (error) {
      if (error.message.includes('未找到日志文件')) {
        throw error;
      }
      throw new Error(`ZIP文件解析失败: ${error.message}`);
    }
  }

  async extractFilesFromZip(buffer, zipPath) {
    const logContents = [];
    
    // 简单的ZIP文件解析（支持常见的ZIP格式）
    try {
      // 尝试使用更简单的方式：解压到临时目录
      const { execSync } = require('child_process');
      const os = require('os');
      const path = require('path');
      
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'log-analysis-'));
      
      try {
        // 使用PowerShell解压（Windows系统）
        if (process.platform === 'win32') {
          execSync(`powershell -Command "Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${tempDir}' -Force"`, {
            timeout: 30000,
            stdio: 'pipe'
          });
        } else {
          // Linux/Mac使用unzip命令
          execSync(`unzip -o '${zipPath}' -d '${tempDir}'`, {
            timeout: 30000,
            stdio: 'pipe'
          });
        }
        
        // 递归读取解压后的文件
        this.readFilesRecursive(tempDir, '', logContents);
        
      } finally {
        // 清理临时目录
        this.cleanupDirectory(tempDir);
      }
      
    } catch (extractError) {
      console.error('ZIP解压失败，尝试其他方法:', extractError.message);
      
      // 如果系统解压失败，尝试手动解析
      await this.parseZipManually(buffer, logContents);
    }
    
    return logContents;
  }

  readFilesRecursive(dirPath, relativePath, logContents) {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });
    
    for (const item of items) {
      const fullPath = path.join(dirPath, item.name);
      const itemRelativePath = relativePath ? `${relativePath}/${item.name}` : item.name;
      
      if (item.isDirectory()) {
        this.readFilesRecursive(fullPath, itemRelativePath, logContents);
      } else if (this.isLogFile(item.name)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const stats = fs.statSync(fullPath);
          
          logContents.push({
            filename: itemRelativePath,
            content: content,
            size: stats.size
          });
        } catch (readError) {
          console.error(`读取文件失败 ${itemRelativePath}:`, readError.message);
        }
      }
    }
  }

  cleanupDirectory(dirPath) {
    try {
      const items = fs.readdirSync(dirPath, { withFileTypes: true });
      
      for (const item of items) {
        const fullPath = path.join(dirPath, item.name);
        if (item.isDirectory()) {
          this.cleanupDirectory(fullPath);
        } else {
          fs.unlinkSync(fullPath);
        }
      }
      
      fs.rmdirSync(dirPath);
    } catch (cleanupError) {
      console.error('清理临时目录失败:', cleanupError.message);
    }
  }

  async parseZipManually(buffer, logContents) {
    // 如果系统解压都失败，提示用户使用其他方式
    throw new Error('无法自动解压ZIP文件。请先手动解压，然后上传解压后的.log或.txt文件');
  }

  async parseTextFile(filePath) {
    const stats = fs.statSync(filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    
    return {
      type: 'single',
      filename: path.basename(filePath),
      content: content,
      size: stats.size
    };
  }

  isLogFile(filename) {
    const logExtensions = ['.log', '.txt', '.json', '.xml', '.csv'];
    const logPatterns = [/log/i, /error/i, /debug/i, /access/i, /system/i];
    
    return logExtensions.some(ext => filename.endsWith(ext)) ||
           logPatterns.some(pattern => pattern.test(filename));
  }

  async tryLoadAdmZip() {
    // 不再需要adm-zip，使用系统内置的解压工具
    return true;
  }

  extractLogPatterns(logContent) {
    const patterns = {
      errors: [],
      warnings: [],
      exceptions: [],
      timestamps: []
    };

    const errorRegex = /\[(ERROR|FATAL|CRITICAL)\].*$/gim;
    const warningRegex = /\[WARN(ING)?\].*$/gim;
    const exceptionRegex = /(Exception|Error|Failed|Timeout).*$/gim;
    const timestampRegex = /\d{4}[-\/]\d{2}[-\/]\d{2}[T\s]\d{2}:\d{2}:\d{2}/g;

    let match;
    while ((match = errorRegex.exec(logContent)) !== null) {
      patterns.errors.push(match[0]);
    }
    while ((match = warningRegex.exec(logContent)) !== null) {
      patterns.warnings.push(match[0]);
    }
    while ((match = exceptionRegex.exec(logContent)) !== null) {
      patterns.exceptions.push(match[0]);
    }
    while ((match = timestampRegex.exec(logContent)) !== null) {
      patterns.timestamps.push(match[0]);
    }

    return patterns;
  }

  buildAnalysisPrompt(parsedLog, userProblem = '') {
    const logSummary = parsedLog.type === 'zip' 
      ? `包含${parsedLog.fileCount}个日志文件，总大小${this.formatFileSize(parsedLog.totalSize)}`
      : `单个日志文件，大小${this.formatFileSize(parsedLog.size)}`;

    const logPreview = parsedLog.type === 'zip' 
      ? parsedLog.files.slice(0, 3).map(f => 
          `=== ${f.filename} ===\n${f.content.substring(0, 2000)}...`
        ).join('\n\n')
      : parsedLog.content.substring(0, 8000);

    return `你是一个专业的日志分析专家。请对以下日志文件进行全面分析。

## 日志信息
- 文件类型: ${parsedLog.type}
- ${logSummary}

## 用户描述的问题
${userProblem || '未提供具体问题描述，请自动识别所有异常和错误'}

## 日志内容预览
\`\`\`
${logPreview}
\`\`\`

请按以下JSON格式返回分析结果：
{
  "summary": "整体问题概述（50字以内）",
  "errorTypes": ["错误类型1", "错误类型2"],
  "criticalErrors": [
    {
      "type": "错误类型",
      "time": "发生时间",
      "message": "错误信息",
      "severity": "high/medium/low",
      "solution": "解决方案"
    }
  ],
  "rootCause": "根本原因分析",
  "recommendations": [
    "建议1",
    "建议2"
  ],
  "affectedComponents": ["受影响的组件"],
  "timeline": "问题发生的时间线",
  "nextSteps": "建议的后续步骤"

注意：只返回JSON，不要其他内容。`;
  }

  async analyzeWithClaude(prompt, onProgress) {
    const tempPromptFile = path.join(require('os').tmpdir(), `log-analysis-prompt-${Date.now()}.txt`);
    fs.writeFileSync(tempPromptFile, prompt, 'utf8');

    try {
      if (onProgress) onProgress(10, '正在启动Claude Code...');
      
      // 使用更稳定的Claude Code调用方式
      const claudeArgs = [
        '-p',                          // 打印模式（非交互）
        '--output-format', 'json',     // JSON输出格式
        `@${tempPromptFile}`           // 从文件读取提示
      ];

      console.log('启动Claude Code，参数:', claudeArgs);

      // 🔧 关键修复：构建干净的环境变量，绕过可能不可用的代理
      const cleanEnv = { 
        ...process.env,
        CLAUDE_CODE_DISABLE_AUTOUPDATE: '1'  // 禁用自动更新检查
      };
      
      // 移除可能导致问题的代理配置
      delete cleanEnv.ANTHROPIC_BASE_URL;
      delete cleanEnv.ANTHROPIC_AUTH_TOKEN;
      delete cleanEnv.HTTP_PROXY;
      delete cleanEnv.HTTPS_PROXY;
      delete cleanEnv.http_proxy;
      delete cleanEnv.https_proxy;

      console.log('环境变量已清理（移除代理配置）');

      const claudeProcess = spawn('claude', claudeArgs, {
        cwd: process.env.USERPROFILE || process.env.HOME,
        env: cleanEnv,  // 使用清理后的环境变量
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true,  // 使用shell以支持Windows路径
        windowsHide: true  // 隐藏Windows控制台窗口
      });

      // 🔧 关键修复：立即关闭stdin，防止Claude Code等待输入
      claudeProcess.stdin.end();
      
      let output = '';
      let errorOutput = '';

      claudeProcess.stdout.on('data', (data) => {
        output += data.toString();
        const progress = Math.min(30 + (output.length / prompt.length) * 50, 80);
        if (onProgress) onProgress(progress, `正在分析日志... (${output.length}字符)`);
      });

      claudeProcess.stderr.on('data', (data) => {
        const errorMsg = data.toString().trim();
        
        // 过滤掉非关键警告信息
        if (errorMsg.includes('no stdin data received') || 
            errorMsg.includes('proceeding without it') ||
            errorMsg.includes('redirect stdin')) {
          console.log('Claude提示（可忽略）:', errorMsg);
          return;  // 不记录为错误
        }
        
        errorOutput += errorMsg + '\n';
        console.log('Claude stderr:', errorMsg);
      });

      return new Promise((resolve, reject) => {
        // 增加超时时间到5分钟（300秒）
        const timeout = setTimeout(() => {
          console.error('Claude Code执行超时');
          try {
            claudeProcess.kill('SIGTERM');
          } catch (killError) {
            console.error('终止进程失败:', killError);
          }
          
          // 如果有部分输出，尝试返回部分结果
          if (output && output.length > 100) {
            resolve({ 
              partialResult: true,
              rawAnalysis: output,
              warning: '分析未完全完成，返回部分结果'
            });
          } else {
            reject(new Error(`分析超时（300秒）。Claude Code响应过慢或无响应。${errorOutput ? '错误信息: ' + errorOutput : ''}`));
          }
        }, 300000);

        claudeProcess.on('close', (code) => {
          clearTimeout(timeout);
          
          if (code === 0) {
            try {
              const result = JSON.parse(output);
              resolve(result);
            } catch (parseError) {
              const jsonMatch = output.match(/\{[\s\S]*\}/);
              if (jsonMatch) {
                resolve(JSON.parse(jsonMatch[0]));
              } else {
                resolve({ rawAnalysis: output });
              }
            }
          } else {
            reject(new Error(`Claude Code执行失败: ${errorOutput || '未知错误'}`));
          }
        });

        claudeProcess.on('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    } finally {
      if (fs.existsSync(tempPromptFile)) {
        fs.unlinkSync(tempPromptFile);
      }
    }
  }

  async startAnalysis(filePath, userProblem = '', onProgress = null) {
    if (this.isAnalyzing) {
      throw new Error('正在进行分析中，请等待当前分析完成');
    }

    this.isAnalyzing = true;
    this.analysisProgress = 0;
    this.currentLogFile = filePath;

    try {
      if (onProgress) onProgress(5, '正在检测Claude Code环境...');
      
      const envCheck = await this.checkClaudeCodeInstallation();
      if (!envCheck.installed) {
        throw new Error(`Claude Code未安装。请访问 https://claude.ai/download 安装`);
      }

      if (onProgress) onProgress(10, '正在验证配置...');

      const configCheck = await this.validateClaudeConfig();
      if (!configCheck.valid) {
        throw new Error(`Claude Code配置无效: ${configCheck.error}`);
      }

      if (onProgress) onProgress(15, '正在解析日志文件...');

      const parsedLog = await this.parseLogFile(filePath);

      if (onProgress) onProgress(25, '正在提取日志模式...');
      
      const logPatterns = parsedLog.type === 'single' 
        ? this.extractLogPatterns(parsedLog.content)
        : null;

      if (onProgress) onProgress(30, '正在构建分析提示...');

      const prompt = this.buildAnalysisPrompt(parsedLog, userProblem);

      if (onProgress) onProgress(35, '正在调用AI分析...');

      const analysisResult = await this.analyzeWithClaude(prompt, onProgress);

      if (onProgress) onProgress(95, '正在生成报告...');

      const finalResult = {
        id: Date.now(),
        timestamp: toLocalISOString(),
        filePath: filePath,
        fileName: path.basename(filePath),
        userProblem: userProblem,
        environment: {
          claudeCode: {
            installed: envCheck.installed,
            version: envCheck.version,
            path: envCheck.path
          },
          config: configCheck
        },
        logInfo: {
          type: parsedLog.type,
          size: parsedLog.type === 'zip' ? parsedLog.totalSize : parsedLog.size,
          fileCount: parsedLog.type === 'zip' ? parsedLog.fileCount : 1
        },
        patterns: logPatterns,
        analysis: analysisResult,
        status: 'completed'
      };

      this.analysisHistory.unshift(finalResult);
      if (this.analysisHistory.length > 20) {
        this.analysisHistory.pop();
      }

      if (onProgress) onProgress(100, '分析完成');

      return finalResult;

    } catch (error) {
      console.error('日志分析失败:', error);
      throw error;
    } finally {
      this.isAnalyzing = false;
      this.analysisProgress = 0;
    }
  }

  stopAnalysis() {
    this.isAnalyzing = false;
    this.analysisProgress = 0;
  }

  getAnalysisHistory() {
    return this.analysisHistory;
  }

  getAnalysisStatus() {
    return {
      isAnalyzing: this.isAnalyzing,
      progress: this.analysisProgress,
      currentFile: this.currentLogFile,
      historyCount: this.analysisHistory.length
    };
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  generateInstallGuide() {
    return `
# Claude Code 安装指南

## Windows 系统安装步骤：

### 方法1：使用npm安装（推荐）
\`\`\`bash
npm install -g @anthropic-ai/claude-code
\`\`\`

### 方法2：使用安装包
1. 访问官网：https://claude.ai/download
2. 下载Windows版本安装包
3. 运行安装程序并按照向导完成安装

## 配置步骤：

### 1. 初始化Claude Code
\`\`\`bash
claude
\`\`\`

### 2. 登录Anthropic账号
首次运行时会提示登录，按照提示完成认证

### 3. 验证安装
\`\`\`bash
claude --version
\`\`\`

## 版本要求：
- Node.js >= 18.0
- Windows 10/11
- Claude Code >= 1.0.0

## 常见问题：
- 如果遇到权限问题，请以管理员身份运行终端
- 如果网络受限，可能需要配置代理
`;
  }
}

module.exports = new LogAnalyzer();
