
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
  };

  // 資料庫開啟失敗
  request.onerror = function(event) {
    console.error("資料庫開啟失敗：", event.target.error);
  };
}

// 網頁載入後，開啟資料庫
openDatabase();
