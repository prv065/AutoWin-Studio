const http = require("node:http");
const https = require("node:https");
const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

class SpeedTestEngine {
  constructor(options = {}) {
    this.options = {
      testDuration: options.testDuration || 10,
      threadCount: options.threadCount || 4,
      concurrency: options.concurrency || 3,
      timeout: options.timeout || 5000,
      ...options
    };

    this.downloadNodes = [
      { url: "https://speed.cloudflare.com/__down?bytes=10000000", name: "Cloudflare" },
      { url: "https://www.speedtest.cn/js/app.js?id=b8f3418ba08a4b65ce4a", name: "SpeedTest CN" },
      { url: "https://www.speedtest.cn/js/vendor.js?id=647f2f9621f73f1ecb7a", name: "SpeedTest Vendor" }
    ];

    this.uploadNodes = [
      { url: "https://speed.cloudflare.com/__up", name: "Cloudflare Upload" },
      { url: "https://httpbin.org/post", name: "HTTPBin Upload" }
    ];
  }

  async runFullTest(progressCallback) {
    const result = {
      timestamp: toLocalISOString(),
      downloadSpeed: null,
      uploadSpeed: null,
      latency: null,
      ispInfo: null,
      qualityGrade: null,
      testDuration: 0
    };

    const startTime = Date.now();

    try {
      // 阶段1: 延迟测试
      progressCallback?.({ phase: "latency", progress: 0, message: "正在测试延迟..." });
      result.latency = await this.measureLatency();
      progressCallback?.({ phase: "latency", progress: 20, message: `延迟测试完成: ${result.latency.avg}ms` });

      // 阶段2: 下载速度测试
      progressCallback?.({ phase: "download", progress: 20, message: "正在测试下载速度..." });
      result.downloadSpeed = await this.measureDownloadSpeed(progressCallback);
      progressCallback?.({ phase: "download", progress: 60, message: `下载速度: ${result.downloadSpeed.toFixed(2)} Mbps` });

      // 阶段3: 上传速度测试
      progressCallback?.({ phase: "upload", progress: 60, message: "正在测试上传速度..." });
      result.uploadSpeed = await this.measureUploadSpeed(progressCallback);
      progressCallback?.({ phase: "upload", progress: 85, message: `上传速度: ${result.uploadSpeed.toFixed(2)} Mbps` });

      // 阶段4: ISP信息查询
      progressCallback?.({ phase: "isp", progress: 85, message: "正在获取运营商信息..." });
      result.ispInfo = await this.queryISPInfo();
      progressCallback?.({ phase: "isp", progress: 95, message: "ISP信息获取完成" });

      // 计算质量等级
      result.qualityGrade = this.calculateQualityGrade(result);
      result.testDuration = (Date.now() - startTime) / 1000;

      progressCallback?.({ phase: "complete", progress: 100, message: "测试完成!", result });

      return result;
    } catch (error) {
      progressCallback?.({ phase: "error", progress: 0, error: error.message });
      throw error;
    }
  }

  async measureLatency(count = 20) {
    const results = [];

    for (let i = 0; i < count; i++) {
      try {
        const start = Date.now();
        await this.httpRequest("https://www.baidu.com", { method: "HEAD", timeout: 3000 });
        const latency = Date.now() - start;
        results.push(latency);
      } catch {
        results.push(null);
      }

      if (i < count - 1) await new Promise(resolve => setTimeout(resolve, 100));
    }

    const validResults = results.filter(r => r !== null);
    if (validResults.length === 0) {
      return { avg: null, min: null, max: null, jitter: null, lossRate: 100 };
    }

    const avg = validResults.reduce((sum, val) => sum + val, 0) / validResults.length;
    const min = Math.min(...validResults);
    const max = Math.max(...validResults);

    let jitter = 0;
    if (validResults.length > 1) {
      const diffs = [];
      for (let i = 1; i < validResults.length; i++) {
        diffs.push(Math.abs(validResults[i] - validResults[i - 1]));
      }
      jitter = diffs.reduce((sum, val) => sum + val, 0) / diffs.length;
    }

    const lossRate = ((results.length - validResults.length) / results.length) * 100;

    return {
      avg: Math.round(avg * 100) / 100,
      min,
      max,
      jitter: Math.round(jitter * 100) / 100,
      lossRate: Math.round(lossRate * 100) / 100
    };
  }

  async measureDownloadSpeed(progressCallback) {
    const nodeCount = Math.min(this.downloadNodes.length, this.concurrency);
    const selectedNodes = this.downloadNodes.slice(0, nodeCount);

    const results = await Promise.allSettled(
      selectedNodes.map((node, index) =>
        this.measureNodeDownloadSpeed(node, index, selectedNodes.length, progressCallback)
      )
    );

    const successfulResults = results
      .filter(r => r.status === "fulfilled")
      .map(r => r.value);

    if (successfulResults.length === 0) {
      throw new Error("所有下载测试节点均失败");
    }

    const weightedAvg = successfulResults.reduce((sum, r) => sum + r.speed, 0) / successfulResults.length;
    return weightedAvg;
  }

  async measureNodeDownloadSpeed(node, index, total, progressCallback) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      let totalBytes = 0;

      const client = node.url.startsWith("https") ? https : http;
      const req = client.get(node.url, { timeout: this.options.timeout }, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }

        res.on("data", (chunk) => {
          totalBytes += chunk.length;
          const elapsed = (Date.now() - startTime) / 1000;
          const currentSpeed = (totalBytes * 8) / (elapsed * 1000000);

          if (progressCallback) {
            const baseProgress = 20;
            const range = 40;
            const progress = baseProgress + (range * ((index + 1) / total));
            progressCallback({
              phase: "download",
              progress,
              message: `${node.name}: ${(currentSpeed).toFixed(2)} Mbps`,
              instantSpeed: currentSpeed
            });
          }
        });

        res.on("end", () => {
          const elapsed = (Date.now() - startTime) / 1000;
          const speedMbps = (totalBytes * 8) / (elapsed * 1000000);
          resolve({ node: node.name, speed: speedMbps, bytes: totalBytes, time: elapsed });
        });
      });

      req.on("error", reject);
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("下载超时"));
      });
    });
  }

  async measureUploadSpeed(progressCallback) {
    const testData = Buffer.alloc(1024 * 1024, "x");
    const node = this.uploadNodes[0];

    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      let uploadedBytes = 0;
      const iterations = 5;

      const uploadIteration = (iteration) => {
        if (iteration >= iterations) {
          const elapsed = (Date.now() - startTime) / 1000;
          const speedMbps = (uploadedBytes * 8) / (elapsed * 1000000);
          resolve(speedMbps);
          return;
        }

        const httpsModule = node.url.startsWith("https") ? https : http;
        const urlObj = new URL(node.url);
        const req = httpsModule.request({
          hostname: urlObj.hostname,
          path: urlObj.pathname,
          method: "POST",
          headers: { "Content-Type": "application/octet-stream", "Content-Length": testData.length },
          timeout: this.options.timeout
        }, (res) => {
          uploadedBytes += testData.length;

          if (progressCallback) {
            const baseProgress = 60;
            const range = 25;
            const progress = baseProgress + (range * ((iteration + 1) / iterations));
            const elapsed = (Date.now() - startTime) / 1000;
            const currentSpeed = (uploadedBytes * 8) / (elapsed * 1000000);
            progressCallback({
              phase: "upload",
              progress,
              message: `上传进度: ${iteration + 1}/${iterations}`,
              instantSpeed: currentSpeed
            });
          }

          setTimeout(() => uploadIteration(iteration + 1), 200);
        });

        req.on("error", reject);
        req.write(testData);
        req.end();
      };

      uploadIteration(0);
    });
  }

  async queryISPInfo() {
    try {
      const response = await this.httpRequest("http://ip-api.com/json/?fields=query,isp,org,as,city,regionName,country", {
        timeout: 3000
      });

      if (response.ok && response.body) {
        const data = JSON.parse(response.body);
        return {
          publicIp: data.query,
          isp: data.isp || "未知",
          org: data.org || "",
          as: data.as || "",
          city: data.city || "",
          region: data.regionName || "",
          country: data.country || "",
          ipType: "IPv4"
        };
      }
    } catch (error) {
      console.warn("[SpeedTest] ISP query failed:", error.message);
    }

    return {
      publicIp: "未知",
      isp: "未知运营商",
      org: "",
      as: "",
      city: "",
      region: "",
      country: "",
      ipType: "IPv4"
    };
  }

  calculateQualityGrade(result) {
    const dl = result.downloadSpeed || 0;
    const ul = result.uploadSpeed || 0;
    const lat = result.latency?.avg || 9999;

    let grade, label, color;

    if (dl >= 100 && ul >= 50 && lat < 20) {
      grade = "excellent";
      label = "优秀";
      color = "#22c55e";
    } else if (dl >= 50 && ul >= 20 && lat < 50) {
      grade = "good";
      label = "良好";
      color = "#84cc16";
    } else if (dl >= 20 && ul >= 10 && lat < 80) {
      grade = "fair";
      label = "一般";
      color = "#eab308";
    } else if (dl >= 10 && ul >= 5 && lat < 150) {
      grade = "poor";
      label = "较差";
      color = "#f97316";
    } else {
      grade = "very_poor";
      label = "很差";
      color = "#ef4444";
    }

    return { grade, label, color };
  }

  httpRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const client = url.startsWith("https") ? https : http;
      const method = options.method || "GET";

      const req = client.request(url, { method, timeout: options.timeout || 5000 }, (res) => {
        let data = "";
        res.on("data", chunk => data += chunk);
        res.on("end", () => resolve({ ok: true, statusCode: res.statusCode, body: data, url }));
      });

      req.on("error", reject);
      req.on("timeout", () => {
        req.destroy();
        reject(new Error("请求超时"));
      });

      if (options.body) req.write(options.body);
      req.end();
    });
  }
}

module.exports = { SpeedTestEngine };