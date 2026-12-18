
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
