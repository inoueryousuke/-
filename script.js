const form = document.getElementById("form");
const tbody = document.querySelector("#records tbody");
const totalEl = document.getElementById("total");
const exportBtn = document.getElementById("export");
let records = JSON.parse(localStorage.getItem("kakeibo") || "[]");

function render() {
  tbody.innerHTML = "";
  let total = 0;
  records.forEach((r, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.date}</td>
      <td>${r.item}</td>
      <td>${r.amount}円</td>
      <td>${r.category}</td>
      <td><button data-i="${i}">削除</button></td>
    `;
    tbody.appendChild(tr);
    total += Number(r.amount);
  });
  totalEl.textContent = `合計: ${total}円`;
  localStorage.setItem("kakeibo", JSON.stringify(records));
  drawChart();
}

form.onsubmit = e => {
  e.preventDefault();
  const date = document.getElementById("date").value;
  const item = document.getElementById("item").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  records.push({ date, item, amount, category });
  form.reset();
  render();
};

tbody.onclick = e => {
  if (e.target.tagName === "BUTTON") {
    const i = e.target.dataset.i;
    records.splice(i, 1);
    render();
  }
};

// カテゴリ別グラフ
function drawChart() {
  const ctx = document.getElementById("chart");
  if (window.chart) window.chart.destroy();

  // カテゴリごとに合計
  const totals = {};
  records.forEach(r => {
    totals[r.category] = (totals[r.category] || 0) + Number(r.amount);
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  window.chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels,
      datasets: [{ label: "カテゴリ別支出", data }]
    }
  });
}

// CSVエクスポート
exportBtn.onclick = () => {
  let csv = "日付,品目,金額,カテゴリ\n";
  records.forEach(r => {
    csv += `${r.date},${r.item},${r.amount},${r.category}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kakeibo.csv";
  a.click();
  URL.revokeObjectURL(url);
};

// 初期表示
render();
