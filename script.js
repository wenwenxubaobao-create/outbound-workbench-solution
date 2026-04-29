const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".site-nav a")];

const navObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  },
  { threshold: [0.28, 0.5, 0.72] }
);

sections.forEach((section) => navObserver.observe(section));

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.panel === target);
    });
    tab.classList.add("active");
  });
});

const statusFilterButtons = document.querySelectorAll("[data-status-filter]");
const queueCards = document.querySelectorAll(".queue-card[data-status]");

statusFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetStatus = button.dataset.statusFilter;
    statusFilterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    queueCards.forEach((card) => {
      card.hidden = targetStatus !== "all" && card.dataset.status !== targetStatus;
    });
  });
});

document.querySelectorAll(".spec-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".spec-card");
    const expanded = card.classList.toggle("expanded");
    button.setAttribute("aria-expanded", String(expanded));
    button.querySelector("em").textContent = expanded ? "收起" : "展开";
  });
});

const workspaceGrid = document.querySelector(".workspace-grid");
const assistantPanel = document.querySelector("[data-assistant-panel]");
const collapseAssistant = document.querySelector("[data-assistant-collapse]");
const expandAssistant = document.querySelector("[data-assistant-expand]");

function setAssistantCollapsed(collapsed) {
  if (!assistantPanel || !workspaceGrid) return;
  assistantPanel.classList.toggle("is-collapsed", collapsed);
  workspaceGrid.classList.toggle("assistant-collapsed", collapsed);
}

collapseAssistant?.addEventListener("click", () => setAssistantCollapsed(true));
expandAssistant?.addEventListener("click", () => setAssistantCollapsed(false));

const detailModal = document.querySelector("#detailModal");
const detailClose = document.querySelector(".detail-close");
const recordDrawer = document.querySelector("#recordDrawer");
const rejectModal = document.querySelector("#rejectModal");
const pendingModal = document.querySelector("#pendingModal");
const systemToast = document.querySelector("#systemToast");

function openDetailModal(type) {
  if (!detailModal) return;
  detailModal.classList.add("open");
  detailModal.setAttribute("aria-hidden", "false");
  document.querySelectorAll("[data-detail-content]").forEach((content) => {
    content.classList.toggle("active", content.dataset.detailContent === type);
  });
}

function closeDetailModal() {
  if (!detailModal) return;
  detailModal.classList.remove("open");
  detailModal.setAttribute("aria-hidden", "true");
}

function openRecordDrawer() {
  if (!recordDrawer) return;
  recordDrawer.classList.add("open");
  recordDrawer.setAttribute("aria-hidden", "false");
}

function closeRecordDrawer() {
  if (!recordDrawer) return;
  recordDrawer.classList.remove("open");
  recordDrawer.setAttribute("aria-hidden", "true");
}

function showSystemToast(message, type = "info") {
  if (!systemToast) return;
  systemToast.textContent = message;
  systemToast.className = `system-toast show ${type}`;
  clearTimeout(showSystemToast.timer);
  showSystemToast.timer = setTimeout(() => {
    systemToast.className = "system-toast";
  }, 2600);
}

function openActionModal(modal) {
  if (!modal) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeActionModal(modal) {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function closeActionModals() {
  closeActionModal(rejectModal);
  closeActionModal(pendingModal);
}

document.querySelectorAll("[data-detail]").forEach((button) => {
  button.addEventListener("click", () => openDetailModal(button.dataset.detail));
});

document.querySelector("[data-records-open]")?.addEventListener("click", openRecordDrawer);
document.querySelectorAll("[data-records-close]").forEach((button) => {
  button.addEventListener("click", closeRecordDrawer);
});

document.querySelectorAll("[data-result-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.resultAction;
    if (action === "approve") {
      showSystemToast("已标记通过，候选人将进入后续流转。", "success");
    }
    if (action === "missed") {
      showSystemToast("已记录未接，本候选人将进入复拨提醒。", "info");
    }
    if (action === "reject") {
      openActionModal(rejectModal);
    }
    if (action === "pending") {
      openActionModal(pendingModal);
    }
  });
});

document.querySelectorAll("[data-action-close]").forEach((button) => {
  button.addEventListener("click", () => closeActionModal(button.closest(".action-modal")));
});

document.querySelectorAll(".action-modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeActionModal(modal);
  });
});

document.querySelectorAll(".follow-row button").forEach((button) => {
  button.addEventListener("click", () => {
    button.parentElement.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

document.querySelectorAll("[data-action-submit]").forEach((button) => {
  button.addEventListener("click", () => {
    const type = button.dataset.actionSubmit;
    closeActionModal(button.closest(".action-modal"));
    if (type === "reject") showSystemToast("已记录不通过原因，候选人状态已更新。", "info");
    if (type === "pending") showSystemToast("已保存待定备注，系统将按跟进时间提醒。", "info");
  });
});

document.querySelectorAll(".record-player").forEach((player) => {
  const playButton = player.querySelector(".record-play");
  const timeLabel = player.querySelector(".record-time");
  const progress = player.querySelector(".record-progress");
  const duration = Number(player.dataset.duration);
  let elapsed = 0;
  let timer = null;

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = String(seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function render() {
    timeLabel.textContent = `${formatTime(elapsed)} / ${formatTime(duration)}`;
    progress.style.width = `${Math.min((elapsed / duration) * 100, 100)}%`;
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    player.classList.remove("playing");
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", "播放录音");
  }

  playButton.addEventListener("click", () => {
    if (timer) {
      stop();
      return;
    }

    document.querySelectorAll(".record-player.playing .record-play").forEach((button) => {
      if (button !== playButton) button.click();
    });

    if (elapsed >= duration) elapsed = 0;
    player.classList.add("playing");
    playButton.textContent = "Ⅱ";
    playButton.setAttribute("aria-label", "暂停录音");
    timer = setInterval(() => {
      elapsed += 1;
      render();
      if (elapsed >= duration) stop();
    }, 1000);
    render();
  });
});

detailClose?.addEventListener("click", closeDetailModal);

detailModal?.addEventListener("click", (event) => {
  if (event.target === detailModal) closeDetailModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDetailModal();
    closeRecordDrawer();
    closeActionModals();
  }
});
