// Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const deadlineInput = document.getElementById("deadlineInput");
const taskList = document.getElementById("taskList");
const completedList = document.getElementById("completed-tasks");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filters button");

// Load Notification Permission
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

// Tasks array
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Save tasks
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add new task
taskForm.addEventListener("submit", e => {
  e.preventDefault();
  const taskText = taskInput.value.trim();
  const category = categorySelect.value;
  const deadline = deadlineInput.value;

  if (taskText !== "") {
    const task = {
      text: taskText,
      category,
      deadline,
      completed: false,
      id: Date.now()
    };
    tasks.push(task);
    saveTasks();
    renderTasks();
    taskInput.value = "";
    deadlineInput.value = "";
    showToast("Task added successfully!", "success");
    scheduleReminder(task);
  } else {
    showToast("Please enter a task!", "warning");
  }
});

// Render tasks
function renderTasks(filter = "all") {
  taskList.innerHTML = "";
  completedList.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");
    li.classList.add("task", task.category);
    li.dataset.id = task.id;

    const deadlineText = task.deadline
      ? `<span class="deadline">⏰ ${new Date(task.deadline).toLocaleString()}</span>`
      : "";

    li.innerHTML = `<span>${task.text}</span>${deadlineText}
                    <button class="complete">${task.completed ? "✅" : "✔️"}</button>
                    <button class="delete">❌</button>`;

    // Filter
    if (filter === "all" || task.category === filter) {
      if (task.completed) {
        completedList.appendChild(li);
      } else {
        taskList.appendChild(li);
      }
    }
  });
}

// Schedule reminder notification
function scheduleReminder(task) {
  if (!task.deadline) return;
  const now = Date.now();
  const timeToDeadline = new Date(task.deadline).getTime() - now;
  if (timeToDeadline > 0) {
    setTimeout(() => {
      if (Notification.permission === "granted") {
        new Notification("Task Reminder", {
          body: `"${task.text}" is due now!`,
          icon: "https://cdn-icons-png.flaticon.com/512/833/833472.png"
        });
      } else {
        alert(`Reminder: "${task.text}" is due now!`);
      }
    }, timeToDeadline);
  }
}

// Handle task actions
document.addEventListener("click", e => {
  if (e.target.classList.contains("delete")) {
    const li = e.target.closest("li");
    const id = Number(li.dataset.id);
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    showToast("Task deleted!", "error");
  }

  if (e.target.classList.contains("complete")) {
    const li = e.target.closest("li");
    const id = Number(li.dataset.id);
    const task = tasks.find(t => t.id === id);
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
    showToast(task.completed ? "Task completed!" : "Task marked active", "info");
  }
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", () => {
  const completedTasks = tasks.filter(t => t.completed);
  if (completedTasks.length === 0) {
    showToast("No completed tasks to clear!", "error");
    return;
  }
  if (confirm("Are you sure you want to clear all completed tasks?")) {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    showToast("Completed tasks cleared!", "success");
  }
});

// Filters
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderTasks(btn.dataset.filter);
  });
});

// Initial render
renderTasks();

// ---------------------------
// Toast Notifications
// ---------------------------
const toastContainer = document.getElementById("toast-container");

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.classList.add("toast", type);

  const text = document.createElement("span");
  text.textContent = message;

  const closeBtn = document.createElement("button");
  closeBtn.classList.add("close-btn");
  closeBtn.innerHTML = "&times;";

  const progress = document.createElement("div");
  progress.classList.add("progress");

  toast.appendChild(text);
  toast.appendChild(closeBtn);
  toast.appendChild(progress);
  toastContainer.appendChild(toast);

  // Trigger slide-in
  setTimeout(() => {
    progress.classList.add("show");
    requestAnimationFrame(() => {
      progress.style.transform = "scaleX(0)";
    });
  }, 50);

  let duration = 3000;
  let startTime = Date.now();
  let remaining = duration;
  let timer;

  function startTimer() {
    timer = setTimeout(() => {
      hideToast();
    }, remaining);
  }

  function pauseTimer() {
    clearTimeout(timer);
    remaining -= Date.now() - startTime;
    progress.style.animationPlayState = "paused";
  }

  function resumeTimer() {
    startTime = Date.now();
    progress.style.animationPlayState = "running";
    startTimer();
  }

  function hideToast() {
    toast.classList.add("hide");
    toast.addEventListener("animationend", () => toast.remove());
  }

  toast.addEventListener("mouseenter", pauseTimer);
  toast.addEventListener("mouseleave", resumeTimer);
  closeBtn.addEventListener("click", hideToast);

  startTimer();
}
