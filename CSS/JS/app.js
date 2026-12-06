const windows = [...document.querySelectorAll(".window")];
const taskButtons = document.querySelector(".active-tasks");
let topZ = 10;

function updateClock() {
  const clock = document.getElementById("clock");
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

function addTask(windowElement) {
  const existing = document.querySelector(`[data-task="${windowElement.id}"]`);
  if (existing) return existing;

  const title = windowElement.querySelector(".titlebar-title").textContent.trim();
  const button = document.createElement("button");
  button.type = "button";
  button.className = "task-button";
  button.dataset.task = windowElement.id;
  button.textContent = title;
  button.addEventListener("click", () => {
    openWindow(windowElement);
  });
  taskButtons.appendChild(button);
  return button;
}

function openWindow(windowElement) {
  if (window.matchMedia("(max-width: 760px)").matches) {
    windows.forEach((openWindowElement) => {
      if (openWindowElement !== windowElement) {
        openWindowElement.classList.remove("active");
      }
    });
  }

  windowElement.classList.add("active");
  windowElement.style.zIndex = ++topZ;

  document.querySelectorAll(".task-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.task === windowElement.id);
  });

  addTask(windowElement).classList.add("active");
}

document.querySelectorAll("[data-window]").forEach((icon) => {
  icon.addEventListener("click", () => {
    const windowElement = document.getElementById(icon.dataset.window);
    if (windowElement) openWindow(windowElement);
  });
});

document.querySelectorAll(".close-window").forEach((button) => {
  button.addEventListener("click", () => {
    const windowElement = button.closest(".window");
    windowElement.classList.remove("active");

    const task = document.querySelector(`[data-task="${windowElement.id}"]`);
    if (task) task.remove();
  });
});

windows.forEach((windowElement) => {
  windowElement.addEventListener("mousedown", () => {
    windowElement.style.zIndex = ++topZ;
  });
});

document.querySelectorAll(".titlebar").forEach((titlebar) => {
  titlebar.addEventListener("mousedown", (event) => {
    if (event.target.closest("button")) return;

    const windowElement = titlebar.closest(".window");
    const startRect = windowElement.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;

    windowElement.style.zIndex = ++topZ;

    function moveWindow(moveEvent) {
      const desktopRect = document.querySelector(".desktop").getBoundingClientRect();
      const nextLeft = startRect.left + moveEvent.clientX - startX;
      const nextTop = startRect.top + moveEvent.clientY - startY;
      const maxLeft = desktopRect.width - windowElement.offsetWidth;
      const maxTop = desktopRect.height - 38 - windowElement.offsetHeight;

      windowElement.style.left = `${Math.max(88, Math.min(nextLeft, maxLeft))}px`;
      windowElement.style.top = `${Math.max(10, Math.min(nextTop, maxTop))}px`;
    }

    function stopMoving() {
      document.removeEventListener("mousemove", moveWindow);
      document.removeEventListener("mouseup", stopMoving);
    }

    document.addEventListener("mousemove", moveWindow);
    document.addEventListener("mouseup", stopMoving);
  });
});

openWindow(document.getElementById("profile-window"));
updateClock();
setInterval(updateClock, 30000);
