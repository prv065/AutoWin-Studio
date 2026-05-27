const http = require("node:http");
const https = require("node:https");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const DIAGNOSIS_TARGETS = [
  { id: 1, name: "百度", url: "https://www.baidu.com", icon: "🔍", category: "搜索引擎" },
  { id: 2, name: "淘宝", url: "https://www.taobao.com", icon: "🛒", category: "电商平台" },
  { id: 3, name: "京东", url: "https://www.jd.com", icon: "📦", category: "电商平台" },
  { id: 4, name: "B站", url: "https://www.bilibili.com", icon: "📺", category: "视频平台" },
  { id: 5, name: "抖音", url: "https://www.douyin.com", icon: "🎵", category: "短视频平台" },
  { id: 6, name: "腾讯", url: "https://www.qq.com", icon: "🐧", category: "综合门户" },
  { id: 7, name: "微博", url: "https://weibo.com", icon: "📢", category: "社交媒体" },
  { id: 8, name: "知乎", url: "https://www.zhihu.com", icon: "💡", category: "知识社区" }
];

class NetworkDiagnosisEngine {
  constructor(options = {}) {
    this.options = {
      concurrency: options.concurrency || 4,
      timeout: options.timeout || 5000,
      retryCount: options.retryCount || 1,
      ...options
    };
  }

  async runDiagnosis(progressCallback) {
    const diagnosisId = `diag_${Date.now()}`;
    const startTime = Date.now();

    progressCallback?.({ phase: "start", progress: 0, message: "开始网络诊断..." });

    try {
      const results = await this.checkAllSites(DIAGNOSIS_TARGETS, progressCallback);

      const summary = this.generateSummary(results);
      const healthScore = this.calculateHealthScore(results);
      const issues = this.identifyIssues(results);

      const diagnosisResult = {
        diagnosisId,
        timestamp: toLocalISOString(),
        duration: (Date.now() - startTime) / 1000,
        totalSites: DIAGNOSIS_TARGETS.length,
        results,
        summary,
        healthScore,
        issues
      };

      progressCallback?.({ phase: "complete", progress: 100, message: "诊断完成!", result: diagnosisResult });

      return diagnosisResult;
    } catch (error) {
      progressCallback?.({ phase: "error", progress: 0, error: error.message });
      throw error;
    }
  }

  async checkAllSites(targets, progressCallback) {
    const results = [];
    let completed = 0;
    const total = targets.length;

    const checkSite = async (target) => {
      const result = await this.checkSingleSite(target);
      completed++;

      if (progressCallback) {
        const progress = Math.round((completed / total) * 90) + 5;
        progressCallback({
          phase: "diagnosis",
          progress,
          message: `检测完成: ${target.name} (${completed}/${total})`,
          siteResult: result
        });
      }

      return result;
    };

    const batches = [];
    for (let i = 0; i < targets.length; i += this.options.concurrency) {
      batches.push(targets.slice(i, i + this.options.concurrency));
    }

    for (const batch of batches) {
      const batchResults = await Promise.all(batch.map(target => checkSite(target)));
      results.push(...batchResults);
    }

    return results;
  }

  async checkSingleSite(target, attempt = 0) {
    const startTime = Date.now();

    try {
      const response = await this.httpRequest(target.url, {
        method: target.url.includes("baidu") ? "GET" : "HEAD",
        timeout: this.options.timeout
      });

      const latency = Date.now() - startTime;

      return {
        siteId: target.id,
        siteName: target.name,
        siteUrl: target.url,
        icon: target.icon,
        category: target.category,
        status: response.ok ? "reachable" : "http_error",
        latencyMs: latency,
        statusCode: response.statusCode,
        errorMessage: response.ok ? null : `HTTP ${response.statusCode}`,
        timestamp: toLocalISOString()
      };
    } catch (error) {
      if (attempt < this.options.retryCount) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return this.checkSingleSite(target, attempt + 1);
      }

      const latency = Date.now() - startTime;
      return {
        siteId: target.id,
        siteName: target.name,
        siteUrl: target.url,
        icon: target.icon,
        category: target.category,
        status: "unreachable",
        latencyMs: latency > this.options.timeout ? null : latency,
        statusCode: null,
        errorMessage: error.message || "连接失败",
        timestamp: toLocalISOString()
      };
    }
  }

  generateSummary(results) {
    const reachable = results.filter(r => r.status === "reachable");
    const unreachable = results.filter(r => r.status !== "reachable");

    const latencies = reachable
      .filter(r => r.latencyMs !== null)
      .map(r => r.latencyMs);

    return {
      totalCount: results.length,
      reachableCount: reachable.length,
      unreachableCount: unreachable.length,
      reachabilityRate: results.length > 0 ? (reachable.length / results.length * 100) : 0,
      averageLatency: latencies.length > 0
        ? Math.round(latencies.reduce((sum, l) => sum + l, 0) / latencies.length)
        : null,
      minLatency: latencies.length > 0 ? Math.min(...latencies) : null,
      maxLatency: latencies.length > 0 ? Math.max(...latencies) : null
    };
  }

  calculateHealthScore(results) {
    let score = 100;

    for (const result of results) {
      if (result.status === "unreachable") {
        score -= 15;
      } else if (result.status === "reachable" && result.latencyMs && result.latencyMs > 500) {
        score -= 5;
      }
    }

    score = Math.max(0, score);

    let grade, label, color;

    if (score >= 90) {
      grade = "excellent"; label = "优秀"; color = "#22c55e";
    } else if (score >= 70) {
      grade = "good"; label = "良好"; color = "#3b82f6";
    } else if (score >= 50) {
      grade = "fair"; label = "一般"; color = "#eab308";
    } else {
      grade = "poor"; label = "较差"; color = "#ef4444";
    }

    return { score, grade, label, color };
  }

  identifyIssues(results) {
    const issues = [];

    for (const result of results) {
      if (result.status === "unreachable") {
        issues.push({
          severity: "high",
          type: "unreachable",
          site: result.siteName,
          message: `${result.siteName} 无法访问`,
          suggestion: "检查网络连接或DNS设置",
          details: result.errorMessage
        });
      } else if (result.latencyMs && result.latencyMs > 500) {
        issues.push({
          severity: "medium",
          type: "high_latency",
          site: result.siteName,
          message: `${result.siteName} 延迟偏高 (${result.latencyMs}ms)`,
          suggestion: "可能存在网络拥堵或服务器负载过高"
        });
      } else if (result.latencyMs && result.latencyMs > 200) {
        issues.push({
          severity: "low",
          type: "moderate_latency",
          site: result.siteName,
          message: `${result.siteName} 响应较慢 (${result.latencyMs}ms)`,
          suggestion: "属于正常范围，但可优化"
        });
      }
    }

    if (issues.filter(i => i.severity === "high").length > 3) {
      issues.push({
        severity: "critical",
        type: "network_issue",
        site: "整体网络",
        message: "多个网站无法访问，可能存在整体网络问题",
        suggestion: "请检查路由器、网线或联系ISP服务商"
      });
    }

    return issues.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
    });
  }

  generateReport(diagnosisResult) {
    const lines = [];
    lines.push("=" .repeat(60));
    lines.push("AutoWin Studio 网络诊断报告");
    lines.push("=" .repeat(60));
    lines.push("");
    lines.push(`诊断时间: ${diagnosisResult.timestamp}`);
    lines.push(`诊断耗时: ${diagnosisResult.duration.toFixed(2)} 秒`);
    lines.push(`诊断ID: ${diagnosisResult.diagnosisId}`);
    lines.push("");
    lines.push("-".repeat(60));
    lines.push("健康评分");
    lines.push("-".repeat(60));
    lines.push(`综合评分: ${diagnosisResult.healthScore.score}/100 (${diagnosisResult.healthScore.label})`);
    lines.push(`可达率: ${diagnosisResult.summary.reachabilityRate.toFixed(1)}%`);
    lines.push(`平均延迟: ${diagnosisResult.summary.averageLatency || "N/A"} ms`);
    lines.push("");

    lines.push("-".repeat(60));
    lines.push("详细结果");
    lines.push("-".repeat(60));

    for (const result of diagnosisResult.results) {
      const statusIcon = result.status === "reachable" ? "✅" : "❌";
      const latencyStr = result.latencyMs !== null ? `${result.latencyMs}ms` : "超时";
      lines.push(`${statusIcon} ${result.icon} ${result.siteName.padEnd(8)} | ${latencyStr.padEnd(10)} | ${result.status}`);
    }

    lines.push("");

    if (diagnosisResult.issues.length > 0) {
      lines.push("-".repeat(60));
      lines.push("发现的问题");
      lines.push("-".repeat(60));

      for (const issue of diagnosisResult.issues) {
        const severityIcon = issue.severity === "critical" ? "🚨" :
                            issue.severity === "high" ? "⚠️" :
                            issue.severity === "medium" ? "ℹ️" : "💡";
        lines.push(`${severityIcon} [${issue.severity.toUpperCase()}] ${issue.message}`);
        lines.push(`   建议: ${issue.suggestion}`);
        lines.push("");
      }
    }

    lines.push("=" .repeat(60));
    lines.push("报告生成完毕");

    return lines.join("\n");
  }

  httpRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const client = url.startsWith("https") ? https : http;
      const method = options.method || "GET";

      const req = client.request(url, { method, timeout: options.timeout || 5000 }, (res) => {
        let data = "";
        res.on("data", chunk => data += chunk);
        res.on("end", () => resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, statusCode: res.statusCode, body: data }));
      });

      req.on("error", reject);
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("请求超时"));
      });

      req.end();
    });
  }
}

module.exports = { NetworkDiagnosisEngine, DIAGNOSIS_TARGETS };