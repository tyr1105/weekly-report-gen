/**
 * AI周报生成器 - 主逻辑
 * 纯前端实现，所有数据处理在浏览器端完成
 */

(function () {
  "use strict";

  // ========================================
  // 工具函数
  // ========================================

  /**
   * 获取当前周的周一和周五日期
   * @returns {{ monday: Date, friday: Date }}
   */
  function getCurrentWeekRange() {
    const now = new Date();
    const day = now.getDay(); // 0=周日, 1=周一...
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    return { monday, friday };
  }

  /**
   * 格式化日期为 YYYY/MM/DD
   * @param {Date} date
   * @returns {string}
   */
  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}/${m}/${d}`;
  }

  /**
   * 格式化日期为中文格式
   * @param {Date} date
   * @returns {string}
   */
  function formatDateCN(date) {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${y}年${m}月${d}日`;
  }

  /**
   * 将多行文本解析为数组（过滤空行）
   * @param {string} text
   * @returns {string[]}
   */
  function parseLines(text) {
    return text
      .split("\n")
      .map((l) => l.replace(/^[-•*\d.)、\s]+/, "").trim())
      .filter((l) => l.length > 0);
  }

  /**
   * 尝试从文本中提取进度百分比
   * @param {string} text
   * @returns {{ text: string, progress: number|null }}
   */
  function extractProgress(text) {
    const match = text.match(/[(（]?\s*(?:完成|进度|done)\s*(\d{1,3})%\s*[)）]?/i);
    if (match) {
      return {
        text: text.replace(match[0], "").trim(),
        progress: parseInt(match[1], 10),
      };
    }
    return { text, progress: null };
  }

  /**
   * 生成进度条文本
   * @param {number} percent
   * @returns {string}
   */
  function progressBar(percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    const filled = Math.round(clamped / 5);
    const empty = 20 - filled;
    return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${clamped}%`;
  }

  /**
   * 根据进度返回状态标记
   * @param {number|null} progress
   * @returns {string}
   */
  function statusTag(progress) {
    if (progress === null) return "●";
    if (progress >= 100) return "✅";
    if (progress >= 70) return "🟢";
    if (progress >= 30) return "🟡";
    return "🔴";
  }

  // ========================================
  // 报告生成器
  // ========================================

  /**
   * 生成报告数据对象
   * @param {object} inputs
   * @returns {object}
   */
  function buildReportData(inputs) {
    const { monday, friday } = getCurrentWeekRange();
    return {
      name: inputs.name || "同事",
      department: inputs.department || "",
      project: inputs.project || "",
      weekRange: `${formatDate(monday)} - ${formatDate(friday)}`,
      weekRangeCN: `${formatDateCN(monday)} — ${formatDateCN(friday)}`,
      workItems: parseLines(inputs.work).map(extractProgress),
      planItems: parseLines(inputs.plan),
      coordItems: parseLines(inputs.coord),
      growthItems: parseLines(inputs.growth),
    };
  }

  // ---------- 分隔线 ----------

  function separator(style) {
    const map = {
      formal: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      concise: "────────────────────────",
      detailed: "╔══════════════════════════════════╗",
      kpi: "▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃",
      humorous: "~wiggle wiggle~ ┻━┻ ︵ ¯\\_(ツ)_/¯",
    };
    return map[style] || map.formal;
  }

  function separatorEnd(style) {
    const map = {
      detailed: "╚══════════════════════════════════╝",
    };
    return map[style] || separator(style);
  }

  // ---------- 正式风格 ----------

  function generateFormal(data) {
    const lines = [];
    const sep = separator("formal");

    lines.push(sep);
    lines.push(`          工 作 周 报`);
    lines.push(sep);
    lines.push("");
    lines.push(`报告人：${data.name}`);
    if (data.department) lines.push(`部　门：${data.department}`);
    if (data.project) lines.push(`项　目：${data.project}`);
    lines.push(`日　期：${data.weekRangeCN}`);
    lines.push("");

    if (data.workItems.length) {
      lines.push(sep);
      lines.push("【本周工作内容】");
      lines.push(sep);
      data.workItems.forEach((item, i) => {
        const tag = statusTag(item.progress);
        let line = `  ${tag} ${i + 1}. ${item.text}`;
        if (item.progress !== null) {
          line += ` （完成${item.progress}%）`;
        }
        lines.push(line);
      });
      lines.push("");
    }

    if (data.planItems.length) {
      lines.push(sep);
      lines.push("【下周工作计划】");
      lines.push(sep);
      data.planItems.forEach((item, i) => {
        lines.push(`  ○ ${i + 1}. ${item}`);
      });
      lines.push("");
    }

    if (data.coordItems.length) {
      lines.push(sep);
      lines.push("【需要协调事项】");
      lines.push(sep);
      data.coordItems.forEach((item, i) => {
        lines.push(`  ⚠ ${i + 1}. ${item}`);
      });
      lines.push("");
    }

    if (data.growthItems.length) {
      lines.push(sep);
      lines.push("【个人成长与收获】");
      lines.push(sep);
      data.growthItems.forEach((item) => {
        lines.push(`  🌱 ${item}`);
      });
      lines.push("");
    }

    lines.push(sep);
    lines.push(`报告人：${data.name}　　日期：${formatDateCN(new Date())}`);
    lines.push(sep);

    return lines.join("\n");
  }

  // ---------- 简洁风格 ----------

  function generateConcise(data) {
    const lines = [];
    const sep = separator("concise");

    lines.push(`📋 周报 | ${data.name} | ${data.weekRange}`);
    if (data.department) lines.push(`部门：${data.department}`);
    lines.push("");

    if (data.workItems.length) {
      lines.push("【本周工作】");
      data.workItems.forEach((item) => {
        const suffix = item.progress !== null ? ` (${item.progress}%)` : "";
        lines.push(`  · ${item.text}${suffix}`);
      });
      lines.push("");
    }

    if (data.planItems.length) {
      lines.push("【下周计划】");
      data.planItems.forEach((item) => {
        lines.push(`  · ${item}`);
      });
      lines.push("");
    }

    if (data.coordItems.length) {
      lines.push("【需协调】");
      data.coordItems.forEach((item) => {
        lines.push(`  · ${item}`);
      });
      lines.push("");
    }

    if (data.growthItems.length) {
      lines.push("【成长】");
      data.growthItems.forEach((item) => {
        lines.push(`  · ${item}`);
      });
    }

    return lines.join("\n");
  }

  // ---------- 详细风格 ----------

  function generateDetailed(data) {
    const lines = [];
    const sep = separator("detailed");
    const sepEnd = separatorEnd("detailed");

    lines.push(sep);
    lines.push("║              工作周报（详细版）");
    lines.push(sep);
    lines.push("║");
    lines.push(`║  报告人：${data.name}`);
    if (data.department) lines.push(`║  部　门：${data.department}`);
    if (data.project) lines.push(`║  项　目：${data.project}`);
    lines.push(`║  周期　：${data.weekRangeCN}`);
    lines.push("║");

    if (data.workItems.length) {
      lines.push("╠══════════════════════════════════╣");
      lines.push("║  【一、本周工作内容】");
      lines.push("╠══════════════════════════════════╣");
      data.workItems.forEach((item, i) => {
        lines.push("║");
        lines.push(`║  任务${i + 1}：${item.text}`);
        const prog = item.progress !== null ? item.progress : "进行中";
        lines.push(`║  进　度：${typeof prog === "number" ? progressBar(prog) : prog}`);
        lines.push(`║  状　态：${statusTag(item.progress)} ${item.progress >= 100 ? "已完成" : "进行中"}`);
      });
      lines.push("║");
    }

    if (data.planItems.length) {
      lines.push("╠══════════════════════════════════╣");
      lines.push("║  【二、下周工作计划】");
      lines.push("╠══════════════════════════════════╣");
      data.planItems.forEach((item, i) => {
        lines.push(`║  ${i + 1}. ${item}`);
      });
      lines.push("║");
    }

    if (data.coordItems.length) {
      lines.push("╠══════════════════════════════════╣");
      lines.push("║  【三、需要协调事项】");
      lines.push("╠══════════════════════════════════╣");
      data.coordItems.forEach((item, i) => {
        lines.push(`║  ⚠ ${item}`);
      });
      lines.push("║");
    }

    if (data.growthItems.length) {
      lines.push("╠══════════════════════════════════╣");
      lines.push("║  【四、个人成长与学习】");
      lines.push("╠══════════════════════════════════╣");
      data.growthItems.forEach((item) => {
        lines.push(`║  📚 ${item}`);
      });
      lines.push("║");
    }

    lines.push(sepEnd);

    return lines.join("\n");
  }

  // ---------- KPI导向风格 ----------

  function generateKPI(data) {
    const lines = [];
    const sep = separator("kpi");

    lines.push(sep);
    lines.push("📊  KPI 周 报 告");
    lines.push(sep);
    lines.push("");
    lines.push(`汇报人：${data.name}${data.department ? "　|　" + data.department : ""}${data.project ? "　|　" + data.project : ""}`);
    lines.push(`周　期：${data.weekRangeCN}`);
    lines.push("");

    // 工作统计
    const total = data.workItems.length;
    const completed = data.workItems.filter((i) => i.progress !== null && i.progress >= 100).length;
    const inProgress = data.workItems.filter((i) => i.progress !== null && i.progress < 100).length;
    const noProgress = data.workItems.filter((i) => i.progress === null).length;

    lines.push("┌─────────────────────────┐");
    lines.push("│  📈 本周数据概览          │");
    lines.push("├─────────────────────────┤");
    lines.push(`│  总任务数：${total}              │`);
    lines.push(`│  ✅ 已完成：${completed}              │`);
    lines.push(`│  🔄 进行中：${inProgress}              │`);
    lines.push(`│  📋 待跟踪：${noProgress}              │`);
    const completionRate = total > 0 ? Math.round(((completed + data.workItems.filter((i) => i.progress !== null && i.progress < 100).reduce((s, i) => s + i.progress, 0) / 100) / total) * 100) : 0;
    lines.push(`│  完成率　：${completionRate}%            │`);
    lines.push("└─────────────────────────┘");
    lines.push("");

    if (data.workItems.length) {
      lines.push("【任务完成情况明细】");
      lines.push(sep);
      data.workItems.forEach((item, i) => {
        const prog = item.progress;
        const bar = prog !== null ? progressBar(prog) : "[░░░░░░░░░░░░░░░░░░░░] N/A";
        lines.push(`  Task #${i + 1}: ${item.text}`);
        lines.push(`    ${bar}`);
        lines.push("");
      });
    }

    if (data.planItems.length) {
      lines.push("【下周目标】");
      lines.push(sep);
      data.planItems.forEach((item, i) => {
        lines.push(`  🎯 ${i + 1}. ${item}`);
      });
      lines.push("");
    }

    if (data.coordItems.length) {
      lines.push("【资源协调需求】");
      lines.push(sep);
      data.coordItems.forEach((item) => {
        lines.push(`  🚧 ${item}`);
      });
      lines.push("");
    }

    if (data.growthItems.length) {
      lines.push("【能力提升记录】");
      lines.push(sep);
      data.growthItems.forEach((item) => {
        lines.push(`  💡 ${item}`);
      });
      lines.push("");
    }

    lines.push(sep);
    lines.push(`汇报人：${data.name} | ${formatDateCN(new Date())}`);

    return lines.join("\n");
  }

  // ---------- 自嘲幽默风格 ----------

  function generateHumorous(data) {
    const lines = [];

    lines.push("╭( ･ㅂ･)و ̑̑ ✧ 又是元气满满写周报的一天！");
    lines.push("");
    lines.push(`🙋 ${data.name}的周报 ${data.department ? "｜" + data.department : ""}`);
    lines.push(`📅 ${data.weekRangeCN}`);
    lines.push("");

    // 随机选择幽默短语
    const workIntros = [
      "【本周又做了些什么呢？(っ°Д°;)っ】",
      "【这周假装很忙的记录】",
      "【本周打工记录（真实版）】",
      "【本周搬砖日志 🧱】",
      "【又苟过了一周 ✌️】",
    ];

    const planIntros = [
      "【下周要做什么（Flag先立起来）🚩】",
      "【下周计划（希望不会鸽）】",
      "【下周TODO（认真脸）】",
    ];

    const coordIntros = [
      "【求求了，帮帮忙 🙏】",
      "【需要大佬们支援】",
      "【呼叫支援！！！】",
    ];

    const growthIntros = [
      "【本周学废了什么 🤔】",
      "【摸鱼…啊不，学习记录】",
      "【成长的烦恼（和收获）】",
    ];

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    if (data.workItems.length) {
      lines.push(pick(workIntros));
      data.workItems.forEach((item, i) => {
        let emoji = "🔧";
        if (item.progress !== null) {
          if (item.progress >= 100) emoji = "✅";
          else if (item.progress >= 50) emoji = "😅";
          else emoji = "😰";
        }
        const suffix =
          item.progress !== null
            ? item.progress >= 100
              ? "（终于搞定了！）"
              : item.progress >= 50
                ? "（还在肝...）"
                : "（刚开了个头，别急）"
            : "";
        lines.push(`  ${emoji} ${item.text}${suffix}`);
      });
      lines.push("");
    }

    if (data.planItems.length) {
      lines.push(pick(planIntros));
      data.planItems.forEach((item) => {
        lines.push(`  🎯 ${item}（我尽量）`);
      });
      lines.push("");
    }

    if (data.coordItems.length) {
      lines.push(pick(coordIntros));
      data.coordItems.forEach((item) => {
        lines.push(`  🆘 ${item}`);
      });
      lines.push("");
    }

    if (data.growthItems.length) {
      lines.push(pick(growthIntros));
      data.growthItems.forEach((item) => {
        lines.push(`  🧠 ${item}（感觉自己又变强了一丢丢）`);
      });
      lines.push("");
    }

    const endings = [
      "以上就是本周的全部内容，老板请过目 (๑•̀ㅂ•́)و✧",
      "周报完毕！祝大家周末愉快～🎉",
      "以上就是我这周的'功绩'，感谢审阅！🙏",
      "汇报完毕，我去继续搬砖了 (ಥ_ಥ)",
    ];

    lines.push(pick(endings));
    lines.push(`　　　　　　　　　—— ${data.name} ${formatDateCN(new Date())}`);

    return lines.join("\n");
  }

  // ========================================
  // 生成器映射
  // ========================================

  const generators = {
    formal: generateFormal,
    concise: generateConcise,
    detailed: generateDetailed,
    kpi: generateKPI,
    humorous: generateHumorous,
  };

  const styleNames = {
    formal: "正式",
    concise: "简洁",
    detailed: "详细",
    kpi: "KPI导向",
    humorous: "幽默",
  };

  const styleEmojis = {
    formal: "👔",
    concise: "✂️",
    detailed: "📊",
    kpi: "📈",
    humorous: "😄",
  };

  // ========================================
  // DOM 操作与事件绑定
  // ========================================

  document.addEventListener("DOMContentLoaded", function () {
    // 元素引用
    const weekInfoEl = document.getElementById("weekInfo");
    const nameInput = document.getElementById("nameInput");
    const deptInput = document.getElementById("deptInput");
    const projectInput = document.getElementById("projectInput");
    const styleSelect = document.getElementById("styleSelect");
    const workInput = document.getElementById("workInput");
    const planInput = document.getElementById("planInput");
    const coordInput = document.getElementById("coordInput");
    const growthInput = document.getElementById("growthInput");
    const generateBtn = document.getElementById("generateBtn");
    const clearBtn = document.getElementById("clearBtn");
    const outputSection = document.getElementById("outputSection");
    const outputContent = document.getElementById("outputContent");
    const styleChips = document.getElementById("styleChips");
    const copyBtn = document.getElementById("copyBtn");
    const downloadBtn = document.getElementById("downloadBtn");
    const printBtn = document.getElementById("printBtn");
    const copyToast = document.getElementById("copyToast");
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = themeToggle.querySelector(".theme-icon");

    // 当前数据和选中的风格
    let currentData = null;
    let activeStyle = styleSelect.value;

    // ---------- 显示当前周信息 ----------
    const { monday, friday } = getCurrentWeekRange();
    weekInfoEl.textContent = `📅 本周：${formatDateCN(monday)} — ${formatDateCN(friday)}`;

    // ---------- 深色模式 ----------
    function applyTheme(dark) {
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      themeIcon.textContent = dark ? "☀️" : "🌙";
      themeToggle.title = dark ? "切换浅色模式" : "切换深色模式";
      try {
        localStorage.setItem("weekly-report-theme", dark ? "dark" : "light");
      } catch (e) {
        // localStorage不可用时忽略
      }
    }

    // 读取保存的主题偏好
    const savedTheme = (function () {
      try {
        return localStorage.getItem("weekly-report-theme");
      } catch (e) {
        return null;
      }
    })();

    if (savedTheme) {
      applyTheme(savedTheme === "dark");
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme(true);
    }

    themeToggle.addEventListener("click", function () {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(!isDark);
    });

    // ---------- 生成风格选择芯片 ----------
    function renderStyleChips() {
      styleChips.innerHTML = "";
      Object.keys(generators).forEach(function (key) {
        const chip = document.createElement("button");
        chip.className = "style-chip" + (key === activeStyle ? " active" : "");
        chip.textContent = `${styleEmojis[key]} ${styleNames[key]}`;
        chip.addEventListener("click", function () {
          activeStyle = key;
          styleSelect.value = key;
          renderReport();
          renderStyleChips();
        });
        styleChips.appendChild(chip);
      });
    }

    // ---------- 收集输入数据 ----------
    function collectInputs() {
      return {
        name: nameInput.value.trim(),
        department: deptInput.value.trim(),
        project: projectInput.value.trim(),
        work: workInput.value,
        plan: planInput.value,
        coord: coordInput.value,
        growth: growthInput.value,
      };
    }

    // ---------- 渲染报告 ----------
    function renderReport() {
      if (!currentData) return;
      const gen = generators[activeStyle];
      if (gen) {
        outputContent.textContent = gen(currentData);
      }
    }

    // ---------- 生成按钮 ----------
    generateBtn.addEventListener("click", function () {
      const inputs = collectInputs();

      if (!inputs.work && !inputs.plan) {
        // 震动提示
        workInput.style.borderColor = "#ef4444";
        workInput.focus();
        setTimeout(function () {
          workInput.style.borderColor = "";
        }, 2000);
        return;
      }

      currentData = buildReportData(inputs);
      activeStyle = styleSelect.value;

      outputSection.style.display = "block";
      renderStyleChips();
      renderReport();

      // 滚动到输出区域
      setTimeout(function () {
        outputSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    });

    // ---------- 清空按钮 ----------
    clearBtn.addEventListener("click", function () {
      nameInput.value = "";
      deptInput.value = "";
      projectInput.value = "";
      workInput.value = "";
      planInput.value = "";
      coordInput.value = "";
      growthInput.value = "";
      outputSection.style.display = "none";
      currentData = null;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // ---------- 复制到剪贴板 ----------
    copyBtn.addEventListener("click", function () {
      const text = outputContent.textContent;
      if (!text) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopyToast).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          showCopyToast();
        } catch (e) {
          alert("复制失败，请手动选择文本复制");
        }
        document.body.removeChild(ta);
      }
    });

    function showCopyToast() {
      copyToast.classList.add("show");
      setTimeout(function () {
        copyToast.classList.remove("show");
      }, 2000);
    }

    // ---------- 下载文本文件 ----------
    downloadBtn.addEventListener("click", function () {
      const text = outputContent.textContent;
      if (!text) return;

      const { monday, friday } = getCurrentWeekRange();
      const name = nameInput.value.trim() || "周报";
      const filename = `${name}_周报_${formatDate(monday).replace(/\//g, "-")}.txt`;

      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    // ---------- 打印 ----------
    printBtn.addEventListener("click", function () {
      window.print();
    });

    // ---------- 风格切换时同步 ----------
    styleSelect.addEventListener("change", function () {
      activeStyle = styleSelect.value;
      if (currentData) {
        renderReport();
        renderStyleChips();
      }
    });

    // ---------- 键盘快捷键 ----------
    document.addEventListener("keydown", function (e) {
      // Ctrl/Cmd + Enter 生成
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        generateBtn.click();
      }
    });

    // ---------- 恢复上次的输入（可选） ----------
    try {
      const saved = localStorage.getItem("weekly-report-draft");
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.name) nameInput.value = draft.name;
        if (draft.department) deptInput.value = draft.department;
        if (draft.project) projectInput.value = draft.project;
      }
    } catch (e) {
      // 忽略
    }

    // 自动保存基本信息
    function saveDraft() {
      try {
        localStorage.setItem(
          "weekly-report-draft",
          JSON.stringify({
            name: nameInput.value.trim(),
            department: deptInput.value.trim(),
            project: projectInput.value.trim(),
          })
        );
      } catch (e) {
        // 忽略
      }
    }

    nameInput.addEventListener("blur", saveDraft);
    deptInput.addEventListener("blur", saveDraft);
    projectInput.addEventListener("blur", saveDraft);
  });
})();
