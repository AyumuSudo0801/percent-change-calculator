const $ = (id) => document.getElementById(id);

const fmt = new Intl.NumberFormat("ja-JP", {
  maximumFractionDigits: 10,
});

function parseNum(el) {
  const v = Number(el.value);
  return Number.isFinite(v) ? v : null;
}

function showError(id, msg) {
  $(id).textContent = msg;
}

function clearForm(formId) {
  const form = $(formId);
  form.reset();
  form.querySelectorAll(".error").forEach((e) => (e.textContent = ""));
}

function renderNumber(num, suffix = "") {
  return `${fmt.format(num)}${suffix}`;
}

function handleDiff(e) {
  e.preventDefault();
  const oldV = parseNum($("diff-old"));
  const newV = parseNum($("diff-new"));
  const errorId = "diff-error";

  if (oldV === null || newV === null) {
    return showError(errorId, "旧値と新値の両方に数値を入力してください。");
  }
  if (oldV === 0) {
    return showError(errorId, "旧値が0の場合、変化率(%)は計算できません。");
  }

  showError(errorId, "");
  const amount = newV - oldV;
  const rate = (amount / oldV) * 100;

  $("diff-amount").textContent = renderNumber(amount);
  $("diff-rate").textContent = renderNumber(rate, "%");
  $("diff-result").hidden = false;
}

function handleNewFromOld(e) {
  e.preventDefault();
  const oldV = parseNum($("o2n-old"));
  const rate = parseNum($("o2n-rate"));
  const errorId = "o2n-error";

  if (oldV === null || rate === null) {
    return showError(errorId, "旧値と変化率(%)を入力してください。");
  }

  showError(errorId, "");
  const value = oldV * (1 + rate / 100);
  $("o2n-value").textContent = renderNumber(value);
  $("o2n-result").hidden = false;
}

function handleOldFromNew(e) {
  e.preventDefault();
  const newV = parseNum($("n2o-new"));
  const rate = parseNum($("n2o-rate"));
  const errorId = "n2o-error";

  if (newV === null || rate === null) {
    return showError(errorId, "新値と変化率(%)を入力してください。");
  }

  const denominator = 1 + rate / 100;
  if (denominator === 0) {
    return showError(errorId, "変化率が -100% の場合、旧値は計算できません。");
  }

  showError(errorId, "");
  const value = newV / denominator;
  $("n2o-value").textContent = renderNumber(value);
  $("n2o-result").hidden = false;
}

function handleTarget(e) {
  e.preventDefault();
  const current = parseNum($("target-current"));
  const rate = parseNum($("target-rate"));
  const errorId = "target-error";

  if (current === null || rate === null) {
    return showError(errorId, "現在値と目標変化率(%)を入力してください。");
  }

  showError(errorId, "");
  const value = current * (1 + rate / 100);
  $("target-value").textContent = renderNumber(value);
  $("target-result").hidden = false;
}

async function copyValue(id) {
  const text = $(id).textContent;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($(id));
    sel.removeAllRanges();
    sel.addRange(range);
  }
}

$("form-diff").addEventListener("submit", handleDiff);
$("form-new-from-old").addEventListener("submit", handleNewFromOld);
$("form-old-from-new").addEventListener("submit", handleOldFromNew);
$("form-target").addEventListener("submit", handleTarget);

const resultMap = {
  "form-diff": "diff-result",
  "form-new-from-old": "o2n-result",
  "form-old-from-new": "n2o-result",
  "form-target": "target-result",
};

document.querySelectorAll("[data-clear]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const formId = btn.dataset.clear;
    clearForm(formId);
    const box = document.getElementById(resultMap[formId]);
    if (box) box.hidden = true;
  });
});

document.querySelectorAll(".copy").forEach((btn) => {
  btn.addEventListener("click", () => copyValue(btn.dataset.copy));
});
