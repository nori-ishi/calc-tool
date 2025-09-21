let grapeData = [];
let entries = [];

const grapeList = document.getElementById("grape-list");
const addBtn = document.getElementById("add-btn");
const confirmBtn = document.getElementById("confirm-btn");
const backBtn = document.getElementById("back-btn");
const resultPage = document.getElementById("result-page");
const calcPage = document.getElementById("calc-page");
const totalAmountEl = document.getElementById("total-amount");
const detailsTableBody = document.querySelector("#details-table tbody");
const downloadBtn = document.getElementById("download-btn");
const checkoutBtn = document.getElementById("checkout-btn");


// JSONデータ読み込み
fetch("grapes.json")
  .then(res => res.json())
  .then(data => {
    grapeData = data;
    addEntry(); // 初期表示で1つだけ入力欄を追加
  });

// 入力フォームを追加
function addEntry() {
  const row = document.createElement("div");
  row.className = "grape-row";

  // 種類選択
  const select = document.createElement("select");
  grapeData.forEach(grape => {
    const option = document.createElement("option");
    option.value = grape.price;
    option.textContent = grape.name;
    select.appendChild(option);
  });

  // 数量入力
  const input = document.createElement("input");
  input.type = "number";
  input.min = 0;
  input.placeholder = "kg";

  row.appendChild(select);
  row.appendChild(input);
  grapeList.appendChild(row);
}

// 「追加」ボタン
addBtn.addEventListener("click", addEntry);

// 「金額確定」ボタン
confirmBtn.addEventListener("click", () => {
  entries = [];
  let total = 0;

  document.querySelectorAll(".grape-row").forEach(row => {
    const select = row.querySelector("select");
    const input = row.querySelector("input");
    const name = select.options[select.selectedIndex].text;
    const price = parseInt(select.value, 10);
    const kg = parseFloat(input.value) || 0;
    const subtotal = price * kg;

    if (kg > 0) {
      entries.push({ name, kg, price, subtotal });
      total += subtotal;
    }
  });

  // 合計表示
  renderDetails();
  totalAmountEl.textContent = total.toLocaleString() + " 円";

  calcPage.classList.add("hidden");
  resultPage.classList.remove("hidden");
});

  // 明細表示（削除機能付き）
function renderDetails() {
  detailsTableBody.innerHTML = "";
  let total = 0;

  entries.forEach((e, index) => {
    total += e.subtotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.name}</td>
      <td>${e.kg}</td>
      <td>${e.price.toLocaleString()}</td>
      <td>${e.subtotal.toLocaleString()}</td>
      <td><button data-index="${index}">削除</button></td>
    `;
    detailsTableBody.appendChild(tr);
  });

  totalAmountEl.textContent = total.toLocaleString() + " 円";

  // 削除ボタンにイベント追加
  detailsTableBody.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.index, 10);
      entries.splice(idx, 1); // 配列から削除
      renderDetails();        // 再描画
    });
  });
}

// 「戻る」ボタン
backBtn.addEventListener("click", () => {
  resultPage.classList.add("hidden");
  calcPage.classList.remove("hidden");
});

// CSVダウンロード
downloadBtn.addEventListener("click", () => {
  let csv = "種類,数量(kg),単価(円),小計(円)\n";
  let total = 0;

  entries.forEach(e => {
    csv += `${e.name},${e.kg},${e.price},${e.subtotal}\n`;
    total += e.subtotal;
  });

  csv += `合計,,,${total}\n`;

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "grapes_sales.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// 決済完了ボタン
checkoutBtn.addEventListener("click", () => {
    // 1. entries をリセット
    entries = [];
    detailsTableBody.innerHTML = "";
    totalAmountEl.textContent = "0 円";
  
    // 2. 計算ページの入力欄をすべて削除
    grapeList.innerHTML = "";
  
    // 3. 初期状態として1行だけ追加
    addEntry();
  
    // 4. ページを切り替える
    resultPage.classList.add("hidden");
    calcPage.classList.remove("hidden");
  });
  
