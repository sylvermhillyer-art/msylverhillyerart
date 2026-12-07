(() => {
  const homeMenu = document.getElementById("home-menu");
  const menuWrap = homeMenu && homeMenu.closest(".menu-wrap");
  const menuButton = menuWrap && menuWrap.querySelector(".menu-button");
  let closeWatchFrame = 0;
  let closeHoverTimer = 0;
  let closeThresholdReached = false;

  const cancelCloseHoverTimer = () => {
    if (closeHoverTimer) {
      window.clearTimeout(closeHoverTimer);
      closeHoverTimer = 0;
    }
  };

  const isHoveringReopenTarget = () => (
    homeMenu.matches(":hover")
    || (menuButton && menuButton.matches(":hover"))
  );

  const isInteracting = () => (
    menuWrap.matches(":hover")
    || menuWrap.contains(document.activeElement)
    || homeMenu.classList.contains("is-open")
  );

  const watchClosing = () => {
    closeWatchFrame = 0;
    if (isInteracting() || homeMenu.classList.contains("closing-locked")) {
      return;
    }

    if (homeMenu.getBoundingClientRect().bottom <= window.innerHeight * 3 / 4) {
      closeThresholdReached = true;
      homeMenu.classList.add("closing-locked");
      return;
    }

    if (parseFloat(getComputedStyle(homeMenu).top) > -homeMenu.offsetHeight + 2) {
      closeWatchFrame = requestAnimationFrame(watchClosing);
    }
  };

  const allowHoverToReverseClose = () => {
    if (!closeThresholdReached || !homeMenu.classList.contains("closing-locked") || closeHoverTimer) {
      return;
    }

    closeHoverTimer = window.setTimeout(() => {
      closeHoverTimer = 0;
      if (closeThresholdReached && homeMenu.classList.contains("closing-locked") && isHoveringReopenTarget()) {
        closeThresholdReached = false;
        homeMenu.classList.remove("closing-locked");
      }
    }, 300);
  };

  if (homeMenu && menuWrap) {
    homeMenu.addEventListener("animationend", (event) => {
      if (event.target === homeMenu && event.animationName === "home-menu-open-from-side") {
        homeMenu.classList.add("has-opened");
      }
    });

    homeMenu.addEventListener("pointerenter", allowHoverToReverseClose);
    homeMenu.addEventListener("pointerleave", cancelCloseHoverTimer);
    if (menuButton) {
      menuButton.addEventListener("pointerenter", allowHoverToReverseClose);
      menuButton.addEventListener("pointerleave", cancelCloseHoverTimer);
    }

    homeMenu.addEventListener("transitionrun", (event) => {
      if (event.target !== homeMenu || event.propertyName !== "top") {
        return;
      }

      if (closeWatchFrame) {
        cancelAnimationFrame(closeWatchFrame);
      }
      closeWatchFrame = requestAnimationFrame(watchClosing);
    });

    homeMenu.addEventListener("transitionend", (event) => {
      if (event.target !== homeMenu || event.propertyName !== "top") {
        return;
      }

      if (parseFloat(getComputedStyle(homeMenu).top) <= -homeMenu.offsetHeight + 2) {
        cancelCloseHoverTimer();
        closeThresholdReached = false;
        homeMenu.classList.remove("has-opened");
        if (!menuWrap.matches(":hover") && !menuWrap.contains(document.activeElement)) {
          homeMenu.classList.remove("closing-locked");
        }
      }
    });

    menuWrap.addEventListener("pointerleave", () => {
      if (parseFloat(getComputedStyle(homeMenu).top) <= -homeMenu.offsetHeight + 2) {
        cancelCloseHoverTimer();
        closeThresholdReached = false;
        homeMenu.classList.remove("has-opened", "closing-locked");
      }
    });
  }
})();
