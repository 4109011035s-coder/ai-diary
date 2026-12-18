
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

  // 清除目前的編輯狀態
  editingConversationId = null;

  // 清空表單內容
  conversationForm.reset();

  // 恢復原本的表單標題
  document.querySelector("#conversation-modal .modal-header h2").textContent =
    "新增對話紀錄";

  // 恢復儲存按鈕文字
  document.querySelector("#conversation-form button[type='submit']").textContent =
    "儲存對話";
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
// 目前正在編輯的對話 ID
let editingConversationId = null;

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

    // 建立右側操作區
    const actions = document.createElement("div");
    actions.className = "conversation-actions";


// 建立查看按鈕
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.textContent = "查看";

// 點擊後開啟完整對話
viewButton.addEventListener("click", function() {
  openConversationDetails(conversation);
});

// 建立編輯按鈕
const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "編輯";

// 點擊後開啟編輯表單
editButton.addEventListener("click", function() {
  editConversation(conversation);
});

actions.append(viewButton, editButton);

    item.append(info, actions);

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

  if (editingConversationId !== null) {
    // 編輯模式：保留原本 ID，更新原紀錄
    conversation.id = editingConversationId;
    store.put(conversation);
  } else {
    // 新增模式：建立一筆新紀錄
    store.add(conversation);
  }

  // 儲存成功
  transaction.oncomplete = function() {
    alert(
      editingConversationId !== null
        ? "對話紀錄已成功更新！"
        : "對話紀錄已成功儲存！"
    );

    // 重設編輯狀態
    editingConversationId = null;

    // 恢復表單標題
    document.querySelector("#conversation-modal .modal-header h2").textContent =
      "新增對話紀錄";

    // 恢復儲存按鈕文字
    document.querySelector("#conversation-form button[type='submit']").textContent =
      "儲存對話";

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



// =================================
// AI Diary｜開啟完整對話
// =================================

// 取得閱讀視窗中的 HTML 元素
const detailModal = document.getElementById("detail-modal");
const closeDetailButton = document.getElementById("close-detail-modal");

const detailTitle = document.getElementById("detail-title");
const detailDate = document.getElementById("detail-date");
const detailPlatform = document.getElementById("detail-platform");
const detailPrompt = document.getElementById("detail-prompt");
const detailResponse = document.getElementById("detail-response");
const detailNotes = document.getElementById("detail-notes");
const detailUrl = document.getElementById("detail-url");

// 開啟完整對話視窗
function openConversationDetails(conversation) {
  // 填入對話資料
  detailTitle.textContent = conversation.title;
  detailDate.textContent = conversation.date || "未填寫日期";
  detailPlatform.textContent = conversation.platform || "未填寫 AI 平台";

  detailPrompt.textContent = conversation.prompt || "尚未填寫 Prompt";
  detailResponse.textContent = conversation.response || "尚未填寫 AI 回覆";
  detailNotes.textContent = conversation.notes || "尚未填寫個人筆記";

  // 檢查分享網址是否為安全的 HTTP 或 HTTPS 網址
  detailUrl.hidden = true;
  detailUrl.removeAttribute("href");

  if (conversation.url) {
    try {
      const parsedUrl = new URL(conversation.url);

      if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
        detailUrl.href = parsedUrl.href;
        detailUrl.hidden = false;
      }
    } catch (error) {
      console.log("分享網址格式不正確");
    }
  }

  // 顯示閱讀視窗
  detailModal.classList.add("show");
}

// 關閉閱讀視窗
function closeDetailModal() {
  detailModal.classList.remove("show");
}

// 點擊右上角 X 關閉
closeDetailButton.addEventListener("click", closeDetailModal);

// 點擊視窗外的背景關閉
detailModal.addEventListener("click", function(event) {
  if (event.target === detailModal) {
    closeDetailModal();
  }
});

// =================================
// AI Diary｜編輯既有對話
// =================================

function editConversation(conversation) {
  // 記住目前正在編輯的資料 ID
  editingConversationId = conversation.id;

  // 將原本資料帶入表單
  document.getElementById("conversation-title").value =
    conversation.title || "";

  document.getElementById("ai-platform").value =
    conversation.platform || "";

  document.getElementById("conversation-date").value =
    conversation.date || "";

  document.getElementById("conversation-url").value =
    conversation.url || "";

  document.getElementById("conversation-prompt").value =
    conversation.prompt || "";

  document.getElementById("conversation-response").value =
    conversation.response || "";

  document.getElementById("conversation-notes").value =
    conversation.notes || "";

  // 修改表單標題
  document.querySelector("#conversation-modal .modal-header h2").textContent =
    "編輯對話紀錄";

  // 修改儲存按鈕文字
  document.querySelector("#conversation-form button[type='submit']").textContent =
    "儲存修改";

  // 開啟原本的表單視窗
  openModal();
}
