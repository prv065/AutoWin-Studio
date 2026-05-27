const net = require("node:net");
const { EventEmitter } = require("node:events");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

class WHOISEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.options = {
      timeout: options.timeout || 10000,
      defaultServer: options.defaultServer || "whois.cnnic.cn",
      followRedirects: options.followRedirects !== false,
      maxRedirects: options.maxRedirects || 5,
      ...options
    };

    this.WHOIS_SERVERS = {
      ".com": "whois.verisign-grs.com",
      ".net": "whois.verisign-grs.com",
      ".org": "whois.pir.org",
      ".edu": "whois.educause.net",
      ".cn": "whois.cnnic.cn",
      ".com.cn": "whois.cnnic.cn",
      ".jp": "whois.jprs.jp",
      ".uk": "whois.nic.uk",
      ".de": "whois.denic.de",
      ".fr": "whois.nic.fr",
      ".au": "whois.auda.org.au",
      ".ca": "whois.cira.ca",
      "*.default": "whois.iana.org"
    };
  }

  async query(domain, progressCallback) {
    if (!domain || typeof domain !== "string") {
      throw new Error("域名不能为空");
    }

    const normalizedDomain = this.normalizeDomain(domain);
    progressCallback?.({ phase: "start", message: `正在查询 WHOIS: ${normalizedDomain}` });

    try {
      let server = this.resolveWHOISServer(normalizedDomain);
      let currentDomain = normalizedDomain;
      let redirectCount = 0;

      while (redirectCount <= this.options.maxRedirects) {
        progressCallback?.({
          phase: "querying",
          attempt: redirectCount + 1,
          server,
          message: `连接到 ${server}...`
        });

        const rawResult = await this.queryServer(server, currentDomain);
        const parsedData = this.parseWHOISResponse(rawResult, normalizedDomain);

        if (this.shouldFollowRedirect(parsedData) && this.options.followRedirects) {
          const redirectServer = this.extractRedirectServer(rawResult);
          if (redirectServer && redirectServer !== server) {
            server = redirectServer;
            currentDomain = normalizedDomain;
            redirectCount++;
            continue;
          }
        }

        const result = {
          domain: normalizedDomain,
          rawWhoisText: rawResult,
          ...parsedData,
          queryTime: toLocalISOString(),
          serverUsed: server,
          redirectsFollowed: redirectCount
        };

        progressCallback?.({ phase: "complete", result });
        return result;
      }

      throw new Error(`重定向次数超过上限 (${this.options.maxRedirects})`);
    } catch (error) {
      progressCallback?.({ phase: "error", error: error.message });
      throw error;
    }
  }

  normalizeDomain(domain) {
    return domain
      .toLowerCase()
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "")
      .replace(/^www\./, "");
  }

  resolveWHOISServer(domain) {
    const parts = domain.split(".");
    if (parts.length < 2) return this.options.defaultServer;

    const tld = "." + parts[parts.length - 1];
    const secondLevel = "." + parts.slice(-2).join(".");

    return this.WHOIS_SERVERS[secondLevel] ||
           this.WHOIS_SERVERS[tld] ||
           this.WHOIS_SERVERS["*.default"];
  }

  queryServer(server, domain) {
    return new Promise((resolve, reject) => {
      const port = 43;
      const socket = new net.Socket();
      let responseData = "";
      const timeout = setTimeout(() => {
        socket.destroy();
        reject(new Error(`WHOIS查询超时 (${this.options.timeout}ms)`));
      }, this.options.timeout);

      socket.connect(port, server, () => {
        socket.write(domain + "\r\n");
      });

      socket.on("data", (data) => {
        responseData += data.toString("utf-8");
      });

      socket.on("close", () => {
        clearTimeout(timeout);
        if (responseData.trim()) {
          resolve(responseData);
        } else {
          reject(new Error("WHOIS服务器返回空响应"));
        }
      });

      socket.on("error", (error) => {
        clearTimeout(timeout);
        reject(new Error(`连接WHOIS服务器失败: ${error.message}`));
      });
    });
  }

  parseWHOISResponse(rawText, domain) {
    const lines = rawText.split("\n");
    const data = {};

    const fieldMappings = {
      "Domain Name": "domainName",
      "Registry Domain ID": "registryDomainId",
      "Registrar WHOIS Server": "registrarWhoisServer",
      "Registrar URL": "registrarUrl",
      "Updated Date": "updatedDate",
      "Creation Date": "creationDate",
      "Registrar Registration Expiration Date": "registrarRegistrationExpirationDate",
      "Registrar": "registrar",
      "Registrant Name": "registrantName",
      "Registrant Organization": "registrantOrganization",
      "Registrant Country": "registrantCountry",
      "Name Server": "nameServers",
      "DNSSEC": "dnssec",
      "Status": "status"
    };

    for (const line of lines) {
      const colonIndex = line.indexOf(":");
      if (colonIndex === -1) continue;

      const key = line.substring(0, colonIndex).trim();
      const value = line.substring(colonIndex + 1).trim();

      if (fieldMappings[key]) {
        const fieldName = fieldMappings[key];

        if (fieldName === "nameServers") {
          if (!data[fieldName]) data[fieldName] = [];
          data[fieldName].push(value);
        } else if (fieldName === "status") {
          if (!data[fieldName]) data[fieldName] = [];
          data[fieldName].push(value);
        } else {
          data[fieldName] = value;
        }
      }
    }

    data.privacyProtected = this.detectPrivacyProtection(data);
    data.domainStatus = this.parseDomainStatus(data.status);
    data.ageDays = this.calculateDomainAge(data.creationDate);

    return data;
  }

  detectPrivacyProtection(data) {
    const privacyIndicators = [
      /privacy/i,
      /redacted/i,
      /protected/i,
      /gdpr/i,
      /whoisguard/i,
      /private/i,
      /proxy/i
    ];

    const registrantFields = [
      data.registrantName,
      data.registrantOrganization,
      data.registrantCountry
    ].filter(Boolean);

    for (const field of registrantFields) {
      for (const pattern of privacyIndicators) {
        if (pattern.test(field)) {
          return true;
        }
      }
    }

    return false;
  }

  parseDomainStatus(statusArray) {
    if (!Array.isArray(statusArray)) return [];

    return statusArray.map(status => {
      const statusLower = status.toLowerCase();
      let type, description;

      if (statusLower.includes("ok")) {
        type = "active";
        description = "正常活跃状态";
      } else if (statusLower.includes("clientdeleteprohibited")) {
        type = "delete_prohibited";
        description = "禁止删除（通常表示域名受保护）";
      } else if (statusLower.includes("clienttransferprohibited")) {
        type = "transfer_prohibited";
        description = "禁止转移（需要授权码才能转移）";
      } else if (statusLower.includes("clientupdateprohibited")) {
        type = "update_prohibited";
        description = "禁止更新注册信息";
      } else if (statusLower.includes("clientrenewprohibited")) {
        type = "renew_prohibited";
        description = "禁止续费";
      } else if (statusLower.includes("pendingdelete") || statusLower.includes("redemptionperiod")) {
        type = "pending_delete";
        description = "待删除/赎回期";
      } else {
        type = "unknown";
        description = status;
      }

      return { code: status, type, description };
    });
  }

  calculateDomainAge(creationDateStr) {
    if (!creationDateStr) return null;

    try {
      const created = new Date(creationDateStr);
      const now = new Date();
      const diffMs = now - created;
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      return {
        days,
        years: Math.floor(days / 365),
        months: Math.floor((days % 365) / 30),
        formatted: `${days} 天`
      };
    } catch {
      return null;
    }
  }

  shouldFollowRedirect(parsedData) {
    const redirectKeywords = ["refer", "whois", "rdap"];
    const rawData = JSON.stringify(parsedData).toLowerCase();
    return redirectKeywords.some(keyword => rawData.includes(keyword));
  }

  extractRedirectServer(rawText) {
    const patterns = [
      /Whois Server:\s*([^\s\n]+)/i,
      /Refer:\s*([^\s\n]+)/i,
      /whois:\s*([^\s\n]+)/i,
      /RDAP URL:\s*([^\s\n]+)/i
    ];

    for (const pattern of patterns) {
      const match = rawText.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }

  async batchQuery(domains, progressCallback) {
    const results = [];

    for (let i = 0; i < domains.length; i++) {
      try {
        const result = await this.query(domains[i], progressCallback);
        results.push({ domain: domains[i], ok: true, data: result });
      } catch (error) {
        results.push({ domain: domains[i], ok: false, error: error.message });
      }

      if (progressCallback) {
        progressCallback({
          phase: "batch_progress",
          current: i + 1,
          total: domains.length,
          message: `进度: ${i + 1}/${domains.length}`
        });
      }

      if (i < domains.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return results;
  }
}

module.exports = { WHOISEngine };