
// AI Diary：網站互動功能

console.log("Welcome to AI Diary!");

// 取得 HTML 中的元素
const openModalButton = document.getElementById("open-modal");
const closeModalButton = document.getElementById("close-modal");
const cancelModalButton = document.getElementById("cancel-modal");
const conversationModal = document.getElementById("conversation-modal");

// 開啟表單視窗
function openModal() {
  conversationModal.classList.add("show");
}

// 關閉表單視窗
function closeModal() {
  conversationModal.classList.remove("show");
}

// 點擊「新增一筆對話」時開啟
openModalButton.addEventListener("click", openModal);

// 點擊右上角 × 時關閉
closeModalButton.addEventListener("click", closeModal);

// 點擊「取消」時關閉
cancelModalButton.addEventListener("click", closeModal);

// 點擊視窗外的暗色背景時關閉
conversationModal.addEventListener("click", function(event) {
  if (event.target === conversationModal) {
    closeModal();
  }
});

// =================================
// AI Diary｜建立本機資料庫
// =================================

// 資料庫名稱
const DB_NAME = "AIDiaryDB";

// 資料庫版本
const DB_VERSION = 1;

// 儲存資料庫的變數
let db;

// 開啟資料庫
function openDatabase() {
  const request = indexedDB.open(DB_NAME, DB_VERSION);

  // 第一次建立資料庫時，設定資料表
  request.onupgradeneeded = function(event) {
    const database = event.target.result;

    // 建立「對話紀錄」資料表
    if (!database.objectStoreNames.contains("conversations")) {
      database.createObjectStore("conversations", {
        keyPath: "id",
        autoIncrement: true
      });
    }
  };

  // 資料庫開啟成功
request.onsuccess = function(event) {
  db = event.target.result;
  console.log("AI Diary 資料庫建立成功！");

  // 開啟資料庫後，讀取既有對話
  loadConversations();
};

  // 資料庫開啟失敗
  request.onerror = function(event) {
    console.error("資料庫開啟失敗：", event.target.error);
  };
}

// 網頁載入後，開啟資料庫
openDatabase();

// =================================
// AI Diary｜儲存與顯示對話
// =================================

// 取得表單與清單元素
const conversationForm = document.getElementById("conversation-form");
const emptyState = document.getElementById("empty-state");
const conversationList = document.getElementById("conversation-list");

// 從資料庫讀取所有對話
function loadConversations() {
  if (!db) return;

  const transaction = db.transaction(["conversations"], "readonly");
  const store = transaction.objectStore("conversations");
  const request = store.getAll();

  request.onsuccess = function() {
    renderConversations(request.result);
  };
}

// 將對話顯示在首頁
function renderConversations(conversations) {
  // 依照儲存時間，由新到舊排列
  conversations.sort((a, b) => b.savedAt - a.savedAt);

  // 清空原本的清單
  conversationList.replaceChildren();

  // 根據是否有資料，切換畫面
  emptyState.hidden = conversations.length > 0;
  conversationList.hidden = conversations.length === 0;

  // 逐筆建立對話項目
  conversations.forEach(function(conversation) {
    const item = document.createElement("div");
    item.className = "conversation-item";

    const info = document.createElement("div");
    info.className = "conversation-info";

    const title = document.createElement("h3");
    title.textContent = conversation.title;

    const description = document.createElement("p");
    description.textContent =
      conversation.notes ||
      conversation.prompt ||
      conversation.response ||
      "尚未填寫摘要";

    const meta = document.createElement("div");
    meta.className = "conversation-meta";

    const date = document.createElement("span");
    date.textContent = conversation.date || "未填寫日期";

    const platform = document.createElement("span");
    platform.textContent = conversation.platform || "未填寫 AI 平台";

    meta.append(date, platform);
    info.append(title, description, meta);
    item.append(info);

    conversationList.append(item);
  });
}

// 點擊「儲存對話」時執行
conversationForm.addEventListener("submit", function(event) {
  // 避免表單提交後重新整理網頁
  event.preventDefault();

  // 確認資料庫已經準備好
  if (!db) {
    alert("資料庫尚未準備完成，請稍後再試。");
    return;
  }

  // 取得表單內容
  const conversation = {
    title: document.getElementById("conversation-title").value.trim(),
    platform: document.getElementById("ai-platform").value.trim(),
    date: document.getElementById("conversation-date").value,
    url: document.getElementById("conversation-url").value.trim(),
    prompt: document.getElementById("conversation-prompt").value.trim(),
    response: document.getElementById("conversation-response").value.trim(),
    notes: document.getElementById("conversation-notes").value.trim(),
    savedAt: Date.now()
  };

  // 開始寫入資料庫
  const transaction = db.transaction(["conversations"], "readwrite");
  const store = transaction.objectStore("conversations");

  store.add(conversation);

  // 儲存成功
  transaction.oncomplete = function() {
    alert("對話紀錄已成功儲存！");

    // 清空表單
    conversationForm.reset();

    // 關閉表單視窗
    closeModal();

    // 更新首頁清單
    loadConversations();
  };

  // 儲存失敗
  transaction.onerror = function() {
    alert("儲存失敗，請稍後再試。");
    console.error("儲存錯誤：", transaction.error);
  };
});

