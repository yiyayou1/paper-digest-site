import { digestData } from "./data.js";

const esc = (value = "") => String(value)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

const safeUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? esc(url.href) : "#";
  } catch { return "#"; }
};

function evidenceLabel(paper) {
  const text = `${paper.results || ""} ${paper.caveats || ""}`;
  if (/综述|框架性|未给出可核验的定量结果/.test(text)) return "框架 / 综述";
  if (paper.work_type === "preprint") return "预印本证据";
  return "研究证据";
}

function links(paper) {
  const items = [];
  if (paper.url) items.push(`<a class="action primary" href="${safeUrl(paper.url)}" target="_blank" rel="noreferrer">原文</a>`);
  if (paper.pdf_url && paper.pdf_url !== paper.url) items.push(`<a class="action" href="${safeUrl(paper.pdf_url)}" target="_blank" rel="noreferrer">PDF</a>`);
  for (const [index, url] of (paper.code_urls || []).slice(0, 2).entries()) {
    items.push(`<a class="action" href="${safeUrl(url)}" target="_blank" rel="noreferrer">${index ? "代码 2" : "代码"}</a>`);
  }
  return items.join("");
}

function detailRow(label, value, tone = "") {
  if (!value) return "";
  return `<div class="detail ${tone}"><div class="detail-label">${esc(label)}</div><div class="detail-copy">${esc(value)}</div></div>`;
}

function paperCard(paper, index) {
  const command = `${paper.ref_id} 的创新点、证据强度和复现难点是什么？`;
  const status = paper.code_urls?.length ? "有代码" : "未发现代码";
  return `<article class="paper-card">
    <div class="paper-topline"><span class="paper-id">${esc(paper.ref_id)}</span><span class="evidence">${esc(evidenceLabel(paper))}</span></div>
    <h3><span class="paper-index">${index + 1}</span>${esc(paper.title)}</h3>
    <div class="meta">${esc(paper.published_at)} · ${esc(paper.source)} · ${esc(status)}</div>
    <p class="why">${esc(paper.one_line)}</p>
    <details><summary><span>展开研究解读</span><span class="chevron" aria-hidden="true"></span></summary>
      <div class="details-body">
        ${detailRow("方法", paper.method)}${detailRow("关键效果", paper.results, "result")}
        ${detailRow("实现与复现", paper.implementation)}${detailRow("应用前景", paper.prospects)}
        ${detailRow("证据边界", paper.caveats, "caution")}
      </div>
    </details>
    <div class="paper-actions">${links(paper)}<button class="copy" type="button" data-copy="${esc(command)}">复制追问</button></div>
  </article>`;
}

function groupSection(group) {
  const icon = group.id === "inference_wam" ? "⚡" : "◉";
  return `<section class="topic" id="${esc(group.id)}" data-topic="${esc(group.id)}" data-paper-count="${group.papers.length}">
    <div class="topic-heading"><span class="topic-icon">${icon}</span><div><div class="eyebrow">专题</div><h2>${esc(group.name)}</h2></div><span class="count">${group.papers.length} 篇</span></div>
    <div class="papers">${group.papers.map(paperCard).join("")}</div>
  </section>`;
}

function page(digest, allDigests) {
  const dateOptions = allDigests.map((item) => `<option value="${esc(item.date)}" ${item.date === digest.date ? "selected" : ""}>${esc(item.date)}</option>`).join("");
  const topicOptions = digest.groups.map((group) => `<option value="${esc(group.id)}">${esc(group.name)} · ${group.papers.length} 篇</option>`).join("");
  const paperCount = digest.groups.reduce((sum, group) => sum + group.papers.length, 0);
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b1628"><title>科研热点日报 · ${esc(digest.date)}</title>
<style>
:root{color-scheme:light;--ink:#13213a;--muted:#66758d;--line:#dce5f0;--panel:#fff;--blue:#2563eb;--wash:#f4f7fb;--shadow:0 14px 34px rgba(25,45,78,.08);font-family:Inter,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-font-smoothing:antialiased}body{margin:0;background:linear-gradient(180deg,#0b1628 0,#12284a 18rem,var(--wash) 18rem);color:var(--ink);font-size:16px;line-height:1.72}a{color:inherit}button{font:inherit}.shell{width:min(100% - 28px,780px);margin:auto;padding:22px 0 64px}.hero{color:#fff;padding:20px 4px 28px}.brand{display:flex;align-items:center;gap:9px;font-size:14px;color:#b9cae8}.brand-mark{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#5eead4,#60a5fa);color:#0b1628;font-weight:900}.hero h1{margin:25px 0 8px;font-size:clamp(30px,8vw,52px);line-height:1.08;letter-spacing:-.04em}.hero-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;color:#c8d6ec}.hero-meta strong{color:#fff}.overview{margin-top:22px;padding:18px 19px;border:1px solid rgba(255,255,255,.16);border-radius:18px;background:rgba(255,255,255,.08);backdrop-filter:blur(12px);font-size:17px;line-height:1.75}.archive{display:flex;gap:8px;overflow:auto;padding:4px 1px 18px;scrollbar-width:none}.archive::-webkit-scrollbar{display:none}.date-chip{flex:none;text-decoration:none;padding:7px 13px;border-radius:999px;background:#e8eef7;color:#52647e;font-size:14px}.date-chip.active{background:#13213a;color:#fff}.topic{margin:18px 0 34px}.topic-heading{display:flex;align-items:center;gap:12px;margin:0 3px 14px}.topic-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#e1ebff;color:#174ea6;font-size:19px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:12px;font-weight:700;color:#7787a0}.topic h2{margin:0;font-size:22px;line-height:1.25}.count{margin-left:auto;color:#66758d;font-size:14px}.papers{display:grid;gap:14px}.paper-card{padding:20px;border:1px solid var(--line);border-radius:20px;background:var(--panel);box-shadow:var(--shadow)}.paper-topline{display:flex;gap:8px;align-items:center}.paper-id,.evidence{display:inline-flex;padding:4px 9px;border-radius:999px;font-size:13px;font-weight:750}.paper-id{background:#e9f0ff;color:#1d4ed8}.evidence{background:#edf8f4;color:#047857}.paper-card h3{display:flex;gap:10px;margin:14px 0 7px;font-size:19px;line-height:1.45;letter-spacing:-.01em}.paper-index{display:grid;flex:0 0 27px;height:27px;place-items:center;border-radius:9px;background:#13213a;color:#fff;font-size:13px}.meta{color:var(--muted);font-size:14px}.why{margin:15px 0 16px;font-size:16.5px;font-weight:600;line-height:1.72}details{border-top:1px solid var(--line)}summary{display:flex;justify-content:space-between;align-items:center;padding:14px 0 2px;cursor:pointer;list-style:none;color:#3a4b66;font-weight:650}summary::-webkit-details-marker{display:none}.chevron{width:9px;height:9px;border-right:2px solid #708099;border-bottom:2px solid #708099;transform:rotate(45deg);transition:.2s}details[open] .chevron{transform:rotate(225deg)}.details-body{display:grid;gap:13px;padding:16px 0 4px}.detail{padding-left:14px;border-left:3px solid #bfdbfe}.detail.result{border-color:#6ee7b7}.detail.caution{border-color:#fcd34d}.detail-label{margin-bottom:3px;font-size:13px;font-weight:800;color:#53647d}.detail-copy{color:#263650}.paper-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.action,.copy{border:1px solid #ccd8e8;border-radius:11px;background:#fff;padding:8px 12px;text-decoration:none;color:#33445f;font-size:14px;font-weight:700;cursor:pointer}.action.primary{border-color:#2563eb;background:#2563eb;color:#fff}.copy{margin-left:auto}.trend{padding:22px;border-radius:20px;background:linear-gradient(135deg,#eaf2ff,#e7f8f6);border:1px solid #d5e6f2}.trend h2{margin:0 0 8px;font-size:19px}.trend p{margin:0;color:#31435d}.footer{padding:28px 8px 0;color:#708099;text-align:center;font-size:13px}@media(min-width:700px){.shell{padding-top:36px}.paper-card{padding:25px}.papers{gap:18px}}@media(max-width:420px){.shell{width:min(100% - 20px,780px)}.hero{padding-left:5px;padding-right:5px}.paper-card{padding:17px}.copy{margin-left:0}.action,.copy{flex:1;text-align:center}.paper-card h3{font-size:18px}}
body{background:linear-gradient(180deg,#0b1628 0,#12284a 28rem,var(--wash) 28rem)}
.topic-filter{position:sticky;top:10px;z-index:10;display:flex;align-items:center;gap:12px;margin:0 0 20px;padding:11px 12px 11px 15px;border:1px solid #d5e0ed;border-radius:16px;background:rgba(255,255,255,.94);box-shadow:0 10px 28px rgba(25,45,78,.1);backdrop-filter:blur(14px)}.filter-label{flex:none;color:#50617a;font-size:14px;font-weight:800}.select-wrap{position:relative;flex:1}.select-wrap:after{content:"";position:absolute;right:15px;top:50%;width:8px;height:8px;border-right:2px solid #61738e;border-bottom:2px solid #61738e;transform:translateY(-70%) rotate(45deg);pointer-events:none}.topic-select{width:100%;appearance:none;-webkit-appearance:none;border:0;border-radius:11px;background:#edf3fb;color:#17243a;padding:10px 38px 10px 13px;font:inherit;font-size:15px;font-weight:750;outline:none}.topic-select:focus{box-shadow:0 0 0 3px rgba(37,99,235,.18)}.topic[hidden]{display:none}@media(max-width:420px){.topic-filter{top:6px;align-items:stretch;flex-direction:column;gap:5px}.filter-label{padding-left:2px;font-size:13px}}
.topic-filter{align-items:stretch;flex-direction:column;gap:8px}.filter-row{display:flex;align-items:center;gap:12px;width:100%}.filter-row .filter-label{width:4.5rem}.filter-row .select-wrap{min-width:0}@media(max-width:420px){.filter-row{align-items:stretch;flex-direction:column;gap:5px}.filter-row .filter-label{width:auto}}
</style></head><body><main class="shell"><header class="hero"><div class="brand"><span class="brand-mark">R</span><span>Research Pulse · 科研情报</span></div><h1>今日值得读的<br>${paperCount} 篇论文</h1><div class="hero-meta"><strong>${esc(digest.date)}</strong><span>·</span><span>${paperCount} 篇精选</span><span>·</span><span>开放获取优先</span></div><div class="overview">${esc(digest.overview)}</div></header>
<div class="topic-filter"><div class="filter-row"><label class="filter-label" for="date-select">选择日期</label><div class="select-wrap"><select class="topic-select" id="date-select">${dateOptions}</select></div></div><div class="filter-row"><label class="filter-label" for="topic-select">选择专题</label><div class="select-wrap"><select class="topic-select" id="topic-select"><option value="all">全部专题 · ${paperCount} 篇</option>${topicOptions}</select></div></div></div>${digest.groups.map(groupSection).join("")}<section class="trend"><h2>趋势判断</h2><p>${esc(digest.trend)}</p></section><footer class="footer">自动检索与编辑判断仅供科研选题参考 · 请以论文原文为准</footer></main>
<script>
const dateSelect=document.querySelector('#date-select');const topicSelect=document.querySelector('#topic-select');const topicSections=[...document.querySelectorAll('[data-topic]')];const params=new URLSearchParams(location.search);const requested=params.get('topic');if(requested&&topicSections.some((section)=>section.dataset.topic===requested))topicSelect.value=requested;dateSelect.addEventListener('change',()=>{const next=new URL(location.href);next.searchParams.set('date',dateSelect.value);location.assign(next)});const applyTopic=()=>{const selected=topicSelect.value;topicSections.forEach((section)=>section.hidden=selected!=='all'&&section.dataset.topic!==selected);const next=new URL(location.href);if(selected==='all')next.searchParams.delete('topic');else next.searchParams.set('topic',selected);history.replaceState(null,'',next)};topicSelect.addEventListener('change',applyTopic);applyTopic();
document.querySelectorAll('[data-copy]').forEach((button)=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copy);button.textContent='已复制';setTimeout(()=>button.textContent='复制追问',1400)}catch{button.textContent='请手动复制'}}));
</script></body></html>`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ ok: true, digests: digestData.digests.length });
    if (url.pathname !== "/") return new Response("Not found", { status: 404 });
    const selectedDate = url.searchParams.get("date");
    const digest = digestData.digests.find((item) => item.date === selectedDate) || digestData.digests[0];
    if (!digest) return new Response("日报尚未生成", { status: 503 });
    return new Response(page(digest, digestData.digests), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
  },
};
