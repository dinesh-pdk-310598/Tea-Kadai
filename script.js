const menuGrid = document.getElementById("menuGrid");
const cartList = document.getElementById("cartList");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartTotal = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const printBillBtn = document.getElementById("printBillBtn");
const payNowBtn = document.getElementById("payNowBtn");
const qrModal = document.getElementById("qrModal");
const closeQr = document.getElementById("closeQr");
const checkoutBtn = document.getElementById("checkoutBtn");
const manageMenuBtn = document.getElementById("manageMenuBtn");
const salesReportBtn = document.getElementById("salesReportBtn");

const menuForm = document.getElementById("menuForm");
const menuId = document.getElementById("menuId");
const menuName = document.getElementById("menuName");
const menuPrice = document.getElementById("menuPrice");
const menuImage = document.getElementById("menuImage");
const menuImageFile = document.getElementById("menuImageFile");
const menuCategory = document.getElementById("menuCategory");
const menuTableBody = document.querySelector("#menuTable tbody");
const resetMenuBtn = document.getElementById("resetMenuBtn");
const saveMenuChangesBtn = document.getElementById("saveMenuChangesBtn");

const salesTableBody = document.querySelector("#salesTable tbody");
const reportSummary = document.getElementById("reportSummary");
const downloadSalesBtn = document.getElementById("downloadSalesBtn");
const salesDayBtn = document.getElementById("salesDayBtn");
const salesMonthBtn = document.getElementById("salesMonthBtn");
const salesYearBtn = document.getElementById("salesYearBtn");
const manageModal = document.getElementById("manageModal");
const closeManage = document.getElementById("closeManage");
const salesModal = document.getElementById("salesModal");
const closeSales = document.getElementById("closeSales");

const STORAGE_KEYS = {
  MENU: "tk-menu-items",
  CART: "tk-cart",
  SALES: "tk-sales-log-v2",
};

const DEFAULT_MENU = [
  {
    id: crypto.randomUUID(),
    name: "Idly",
    price: 15,
    category: "Breakfast",
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Puttu",
    price: 30,
    category: "Breakfast",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Poori",
    price: 35,
    category: "Breakfast",
    image:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Tea",
    price: 12,
    category: "Beverage",
    image:
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Coffee",
    price: 18,
    category: "Beverage",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Dosai",
    price: 40,
    category: "Tiffin",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Vada",
    price: 12,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60",
  },
  {
    id: crypto.randomUUID(),
    name: "Pazhampori",
    price: 20,
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60",
  },
];

let menuItems = loadFromStorage(STORAGE_KEYS.MENU, DEFAULT_MENU);
let cart = loadFromStorage(STORAGE_KEYS.CART, {});
let salesLog = normalizeSalesLog(loadFromStorage(STORAGE_KEYS.SALES, []));
if (!salesLog.length) {
  const legacy = normalizeSalesLog(loadFromStorage("tk-sales-log", []));
  salesLog = legacy;
}
let salesView = "day"; // day | month | year
let reorderPending = false;

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatCurrency(value) {
  return `₹${value.toFixed(2)}`;
}

function normalizeSalesLog(log) {
  if (!Array.isArray(log)) return [];
  return log.map((entry) => {
    if (entry.timestamp) return entry;
    if (entry.month) {
      const parsed = Date.parse(`${entry.month}-01T00:00:00`);
      return { timestamp: Number.isNaN(parsed) ? Date.now() : parsed, total: entry.total || 0 };
    }
    return { timestamp: Date.now(), total: entry.total || 0 };
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderMenu() {
  menuGrid.innerHTML = "";
  menuItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML = `
      <img src="${item.image || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=60"}" alt="${item.name}" />
      <div class="menu-body">
        <div class="menu-name">${item.name}</div>
        <div class="menu-meta"><span>${item.category || "Special"}</span><span>${formatCurrency(
      item.price
    )}</span></div>
      </div>
    `;
    card.addEventListener("click", () => addToCart(item.id));
    menuGrid.appendChild(card);
  });
  renderMenuTable();
}

function renderMenuTable() {
  menuTableBody.innerHTML = "";
  menuItems.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>${item.category || ""}</td>
      <td>
        <button class="secondary" data-edit="${item.id}">Edit</button>
        <button class="danger" data-delete="${item.id}">Delete</button>
        <button class="secondary" data-moveup="${item.id}">↑</button>
        <button class="secondary" data-movedown="${item.id}">↓</button>
      </td>
    `;
    menuTableBody.appendChild(tr);
  });

  menuTableBody.querySelectorAll("[data-edit]").forEach((btn) =>
    btn.addEventListener("click", () => startEditMenu(btn.dataset.edit))
  );
  menuTableBody.querySelectorAll("[data-delete]").forEach((btn) =>
    btn.addEventListener("click", () => deleteMenuItem(btn.dataset.delete))
  );
  menuTableBody.querySelectorAll("[data-moveup]").forEach((btn) =>
    btn.addEventListener("click", () => moveMenu(btn.dataset.moveup, -1))
  );
  menuTableBody.querySelectorAll("[data-movedown]").forEach((btn) =>
    btn.addEventListener("click", () => moveMenu(btn.dataset.movedown, 1))
  );
}

function renderCart() {
  cartList.innerHTML = "";
  const entries = Object.entries(cart);
  if (!entries.length) {
    cartList.innerHTML = `<p class="muted">Cart is empty. Tap menu items to add.</p>`;
  }

  let subtotal = 0;
  entries.forEach(([id, qty]) => {
    const item = menuItems.find((m) => m.id === id);
    if (!item) return;
    const lineTotal = item.price * qty;
    subtotal += lineTotal;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <div class="name">${item.name}</div>
        <div class="price">${formatCurrency(item.price)} each</div>
      </div>
      <div class="qty">
        <button data-dec="${item.id}">-</button>
        <span>${qty}</span>
        <button data-inc="${item.id}">+</button>
      </div>
      <div class="line-total">${formatCurrency(lineTotal)}</div>
    `;
    cartList.appendChild(row);
  });

  const total = subtotal;
  cartCount.textContent = entries.reduce((acc, [, qty]) => acc + qty, 0);
  cartSubtotal.textContent = formatCurrency(subtotal);
  cartTotal.textContent = formatCurrency(total);
  saveToStorage(STORAGE_KEYS.CART, cart);

  cartList.querySelectorAll("[data-inc]").forEach((btn) =>
    btn.addEventListener("click", () => changeQty(btn.dataset.inc, 1))
  );
  cartList.querySelectorAll("[data-dec]").forEach((btn) =>
    btn.addEventListener("click", () => changeQty(btn.dataset.dec, -1))
  );
}

function addToCart(itemId) {
  cart[itemId] = (cart[itemId] || 0) + 1;
  renderCart();
}

function moveMenu(id, delta) {
  const idx = menuItems.findIndex((m) => m.id === id);
  if (idx === -1) return;
  const target = idx + delta;
  if (target < 0 || target >= menuItems.length) return;
  const [item] = menuItems.splice(idx, 1);
  menuItems.splice(target, 0, item);
  reorderPending = true;
  updateReorderButton();
  renderMenu();
}

function changeQty(itemId, delta) {
  if (!cart[itemId]) return;
  cart[itemId] += delta;
  if (cart[itemId] <= 0) delete cart[itemId];
  renderCart();
}

function clearCart() {
  cart = {};
  renderCart();
}

function startEditMenu(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;
  menuId.value = item.id;
  menuName.value = item.name;
  menuPrice.value = item.price;
  menuImage.value = item.image || "";
  menuCategory.value = item.category || "";
  menuName.focus();
}

function deleteMenuItem(id) {
  if (!confirm("Delete this menu item?")) return;
  menuItems = menuItems.filter((m) => m.id !== id);
  if (cart[id]) delete cart[id];
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  renderMenu();
  renderCart();
}

function resetMenuForm() {
  menuId.value = "";
  menuName.value = "";
  menuPrice.value = "";
  menuImage.value = "";
  menuCategory.value = "";
  menuImageFile.value = "";
}

function saveMenuChanges() {
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  reorderPending = false;
  updateReorderButton();
  renderMenu();
  toggleManageModal(false);
  alert("Changes saved");
}

async function handleMenuSubmit(e) {
  e.preventDefault();
  const name = menuName.value.trim();
  const price = parseFloat(menuPrice.value || "0");
  const imageUrl = menuImage.value.trim();
  const category = menuCategory.value.trim();
  if (!name || price < 0) return;

  const file = menuImageFile.files?.[0];
  const uploaded = file ? await readFileAsDataUrl(file) : "";
  const image = uploaded || imageUrl;

  if (menuId.value) {
    const idx = menuItems.findIndex((m) => m.id === menuId.value);
    if (idx >= 0) {
      menuItems[idx] = { ...menuItems[idx], name, price, image, category };
    }
  } else {
    menuItems.push({
      id: crypto.randomUUID(),
      name,
      price,
      image,
      category,
    });
  }
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  reorderPending = false;
  updateReorderButton();
  resetMenuForm();
  renderMenu();
}

function toggleQrModal(show) {
  qrModal.classList.toggle("show", show);
}

function checkout() {
  const entries = Object.entries(cart);
  if (!entries.length) {
    alert("Cart is empty.");
    return;
  }
  const subtotal = entries.reduce((acc, [id, qty]) => {
    const item = menuItems.find((m) => m.id === id);
    return acc + (item ? item.price * qty : 0);
  }, 0);
  const total = subtotal;
  const now = Date.now();
  salesLog.push({ timestamp: now, total });
  saveToStorage(STORAGE_KEYS.SALES, salesLog);
  clearCart();
  renderSales();
  toggleQrModal(false);
  alert("Payment logged. Thank you!");
}

function downloadSalesCsv() {
  if (!salesLog.length) {
    alert("No sales to download yet.");
    return;
  }
  const header = ["Date", "Time", "Total"];
  const rows = aggregateSales(salesLog, salesView).map((entry) => [
    entry.date,
    salesView === "day" ? entry.time : "",
    entry.total.toFixed(2),
  ]);
  const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sales-report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function renderSales() {
  salesTableBody.innerHTML = "";
  const aggregated = aggregateSales(salesLog, salesView);
  const showTime = salesView === "day";
  aggregated.forEach((entry) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${entry.date}</td>
      <td>${showTime ? entry.time : ""}</td>
      <td>${formatCurrency(entry.total)}</td>
    `;
    salesTableBody.appendChild(tr);
  });

  const totalRevenue = salesLog.reduce((acc, s) => acc + s.total, 0);
  const totalOrders = salesLog.length;
  reportSummary.innerHTML = "";
  const chips = [
    { label: "Total revenue", value: formatCurrency(totalRevenue) },
    { label: "Total orders", value: totalOrders },
  ];
  chips.forEach((c) => {
    const div = document.createElement("div");
    div.className = "chip";
    div.textContent = `${c.label}: ${c.value}`;
    reportSummary.appendChild(div);
  });
}

function printBill() {
  window.print();
}

function wireEvents() {
  clearCartBtn.addEventListener("click", clearCart);
  printBillBtn.addEventListener("click", printBill);
  payNowBtn.addEventListener("click", () => toggleQrModal(true));
  closeQr.addEventListener("click", () => toggleQrModal(false));
  qrModal.addEventListener("click", (e) => {
    if (e.target === qrModal) toggleQrModal(false);
  });
  checkoutBtn.addEventListener("click", checkout);
  menuForm.addEventListener("submit", handleMenuSubmit);
  resetMenuBtn.addEventListener("click", resetMenuForm);
  manageMenuBtn.addEventListener("click", () => toggleManageModal(true));
  salesReportBtn.addEventListener("click", () => toggleSalesModal(true));
  closeManage.addEventListener("click", () => toggleManageModal(false));
  closeSales.addEventListener("click", () => toggleSalesModal(false));
  manageModal.addEventListener("click", (e) => {
    if (e.target === manageModal) toggleManageModal(false);
  });
  salesModal.addEventListener("click", (e) => {
    if (e.target === salesModal) toggleSalesModal(false);
  });
  downloadSalesBtn.addEventListener("click", downloadSalesCsv);
  salesDayBtn.addEventListener("click", () => setSalesView("day"));
  salesMonthBtn.addEventListener("click", () => setSalesView("month"));
  salesYearBtn.addEventListener("click", () => setSalesView("year"));
  saveMenuChangesBtn.addEventListener("click", saveMenuChanges);
}

function toggleManageModal(show) {
  manageModal.classList.toggle("show", show);
}

function toggleSalesModal(show) {
  salesModal.classList.toggle("show", show);
}

function setSalesView(view) {
  salesView = view;
  [salesDayBtn, salesMonthBtn, salesYearBtn].forEach((btn) =>
    btn.classList.remove("active")
  );
  if (view === "day") salesDayBtn.classList.add("active");
  if (view === "month") salesMonthBtn.classList.add("active");
  if (view === "year") salesYearBtn.classList.add("active");
  renderSales();
}

function aggregateSales(log, view) {
  if (view === "day") {
    return [...log]
      .sort((a, b) => b.timestamp - a.timestamp)
      .map((entry) => {
        const d = new Date(entry.timestamp);
        return {
          date: d.toLocaleDateString(),
          time: d.toLocaleTimeString(),
          total: entry.total,
        };
      });
  }

  const grouped = {};
  log.forEach((entry) => {
    const d = new Date(entry.timestamp);
    let key;
    if (view === "year") {
      key = `${d.getFullYear()}`;
    } else if (view === "month") {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    } else {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
    }
    grouped[key] = (grouped[key] || 0) + entry.total;
  });

  return Object.entries(grouped)
    .map(([key, total]) => {
      const parts = key.split("-");
      if (view === "year") {
        return { date: key, time: "", total };
      }
      if (view === "month") {
        const [y, m] = parts;
        const monthName = new Date(`${key}-01T00:00:00`).toLocaleString(
          undefined,
          { month: "short", year: "numeric" }
        );
        return { date: monthName, time: "", total };
      }
      const [y, m, d] = parts;
      const dateStr = `${d}-${m}-${y}`;
      return { date: dateStr, time: "", total };
    })
    .sort((a, b) => {
      const da = Date.parse(a.date);
      const db = Date.parse(b.date);
      return db - da;
    });
}

function updateReorderButton() {
  if (!saveMenuChangesBtn) return;
  saveMenuChangesBtn.disabled = !reorderPending;
}

function init() {
  renderMenu();
  renderCart();
  renderSales();
  wireEvents();
  setSalesView("day");
  updateReorderButton();
}

document.addEventListener("DOMContentLoaded", init);

