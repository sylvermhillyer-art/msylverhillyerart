(() => {
  const homeMenu = document.getElementById("home-menu");
  const menuWrap = homeMenu && homeMenu.closest(".menu-wrap");
  let closeWatchFrame = 0;
  let closeHoverTimer = 0;
  let reopenHoverTimer = 0;
  let closeAfterOpening = false;
  let closeThresholdReached = false;

  const cancelCloseHoverTimer = () => {
    if (closeHoverTimer) {
      window.clearTimeout(closeHoverTimer);
      closeHoverTimer = 0;
    }
  };

  const cancelReopenHoverTimer = () => {
    if (reopenHoverTimer) {
      window.clearTimeout(reopenHoverTimer);
      reopenHoverTimer = 0;
    }
  };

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

  const closeMenu = () => {
    closeHoverTimer = 0;
    if (menuWrap.matches(":hover")) {
      return;
    }

    if (!homeMenu.classList.contains("has-opened")) {
      closeAfterOpening = true;
      return;
    }

    homeMenu.classList.remove("hover-open");
  };

  if (homeMenu && menuWrap) {
    menuWrap.addEventListener("pointerenter", () => {
      cancelCloseHoverTimer();
      closeAfterOpening = false;

      if (closeThresholdReached && homeMenu.classList.contains("closing-locked")) {
        cancelReopenHoverTimer();
        reopenHoverTimer = window.setTimeout(() => {
          reopenHoverTimer = 0;
          if (closeThresholdReached && homeMenu.classList.contains("closing-locked") && menuWrap.matches(":hover")) {
            closeThresholdReached = false;
            homeMenu.classList.remove("closing-locked");
            homeMenu.classList.add("hover-open");
          }
        }, 300);
        return;
      }

      cancelReopenHoverTimer();
      homeMenu.classList.add("hover-open");
    });

    menuWrap.addEventListener("pointerleave", () => {
      cancelReopenHoverTimer();
      cancelCloseHoverTimer();
      closeHoverTimer = window.setTimeout(closeMenu, 250);
    });

    homeMenu.addEventListener("animationend", (event) => {
      if (event.target === homeMenu && event.animationName === "home-menu-open-from-side") {
        homeMenu.classList.add("has-opened");
        if (closeAfterOpening && !menuWrap.matches(":hover")) {
          closeAfterOpening = false;
          homeMenu.classList.remove("hover-open");
        }
      }
    });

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
        cancelReopenHoverTimer();
        cancelCloseHoverTimer();
        closeThresholdReached = false;
        homeMenu.classList.remove("has-opened");
        homeMenu.classList.remove("closing-locked");
      }
    });
  }
})();
