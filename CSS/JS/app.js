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

function stopWindowMedia(windowElement) {
  windowElement.querySelectorAll("iframe").forEach((frame) => {
    if (!frame.dataset.originalSrc) frame.dataset.originalSrc = frame.src;
    frame.src = "about:blank";
  });
}

function resumeWindowMedia(windowElement) {
  windowElement.querySelectorAll("iframe[data-original-src]").forEach((frame) => {
    frame.src = frame.dataset.originalSrc;
  });
}

function openWindow(windowElement) {
  if (window.matchMedia("(max-width: 760px)").matches) {
    windows.forEach((openWindowElement) => {
      if (openWindowElement !== windowElement && openWindowElement.classList.contains("active")) {
        stopWindowMedia(openWindowElement);
        openWindowElement.classList.remove("active");
      }
    });
  }

  windowElement.classList.add("active");
  resumeWindowMedia(windowElement);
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
    stopWindowMedia(windowElement);
    windowElement.classList.remove("active");

    const task = document.querySelector(`[data-task="${windowElement.id}"]`);
    if (task) task.remove();
  });
});

document.querySelector("#enter-button").addEventListener("click", () => {
  const startupSound = document.getElementById("startup-sound");
  startupSound.currentTime = 0;
  const playback = startupSound.play();
  document.body.classList.add("entered");
  document.getElementById("welcome-screen").hidden = true;

  playback.catch((error) => {
    console.error("No se pudo reproducir el sonido de inicio:", error);
  });
});

windows.forEach((windowElement) => {
  windowElement.addEventListener("mousedown", () => {
    windowElement.style.zIndex = ++topZ;
  });
});

document.querySelectorAll(".titlebar").forEach((titlebar) => {
  let dragState = null;

  titlebar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button") || !event.isPrimary) return;

    const windowElement = titlebar.closest(".window");
    const desktop = document.querySelector(".desktop");
    const startRect = windowElement.getBoundingClientRect();
    const desktopRect = desktop.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startLeft: startRect.left - desktopRect.left,
      startTop: startRect.top - desktopRect.top
    };
    windowElement.style.zIndex = ++topZ;
    titlebar.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  titlebar.addEventListener("pointermove", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    const windowElement = titlebar.closest(".window");
    const desktopRect = document.querySelector(".desktop").getBoundingClientRect();
    const minLeft = window.matchMedia("(max-width: 760px)").matches ? 6 : 88;
    const maxLeft = Math.max(minLeft, desktopRect.width - windowElement.offsetWidth);
    const maxTop = Math.max(10, desktopRect.height - windowElement.offsetHeight);
    const nextLeft = dragState.startLeft + event.clientX - dragState.startX;
    const nextTop = dragState.startTop + event.clientY - dragState.startY;

    windowElement.style.left = `${Math.max(minLeft, Math.min(nextLeft, maxLeft))}px`;
    windowElement.style.top = `${Math.max(10, Math.min(nextTop, maxTop))}px`;
  });

  function stopDragging(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    dragState = null;
  }

  titlebar.addEventListener("pointerup", stopDragging);
  titlebar.addEventListener("pointercancel", stopDragging);
  titlebar.addEventListener("lostpointercapture", stopDragging);
});

openWindow(document.getElementById("profile-window"));
updateClock();
setInterval(updateClock, 30000);
