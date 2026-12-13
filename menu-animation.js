(() => {
  const homeMenu = document.getElementById("home-menu");
  const menuWrap = homeMenu && homeMenu.closest(".menu-wrap");
  const menuButton = menuWrap && menuWrap.querySelector(".menu-button");
  const mobileMenuQuery = window.matchMedia("(max-width: 900px)");
  const submenuItems = homeMenu
    ? Array.from(homeMenu.querySelectorAll(".exhibitions-menu-item, .portfolio-menu-item"))
    : [];
  let closeWatchFrame = 0;
  let closeHoverTimer = 0;
  let reopenHoverTimer = 0;
  let closeAfterOpening = false;
  let closeThresholdReached = false;
  let activeMobileSubmenu = null;
  let mobileSubmenuTimer = 0;
  let mobileNavigationTimer = 0;

  const clearMobileSubmenuTimer = () => {
    if (mobileSubmenuTimer) {
      window.clearTimeout(mobileSubmenuTimer);
      mobileSubmenuTimer = 0;
    }
  };

  const resetMobileSubmenus = () => {
    clearMobileSubmenuTimer();
    submenuItems.forEach((item) => item.classList.remove("is-expanded"));
    activeMobileSubmenu = null;
  };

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
    if (menuButton) {
      menuButton.addEventListener("click", () => {
        if (!mobileMenuQuery.matches || homeMenu.classList.contains("is-open")) {
          return;
        }
        resetMobileSubmenus();
      });
    }

    submenuItems.forEach((item) => {
      const parentLink = item.querySelector(":scope > a");
      if (!parentLink) return;

      parentLink.addEventListener("click", (event) => {
        if (!mobileMenuQuery.matches) return;
        if (
          homeMenu.classList.contains("is-open")
          && activeMobileSubmenu === item
          && item.classList.contains("portfolio-menu-item")
        ) return;
        event.preventDefault();
        event.stopPropagation();
        if (!homeMenu.classList.contains("is-open") || activeMobileSubmenu === item) {
          return;
        }

        clearMobileSubmenuTimer();
        if (!activeMobileSubmenu) {
          item.classList.add("is-expanded");
          activeMobileSubmenu = item;
          return;
        }

        activeMobileSubmenu.classList.remove("is-expanded");
        activeMobileSubmenu = null;
        mobileSubmenuTimer = window.setTimeout(() => {
          mobileSubmenuTimer = 0;
          if (homeMenu.classList.contains("is-open")) {
            item.classList.add("is-expanded");
            activeMobileSubmenu = item;
          }
        }, 500);
      });
    });

    homeMenu.addEventListener("click", (event) => {
      if (!mobileMenuQuery.matches || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link || !homeMenu.contains(link) || event.defaultPrevented) return;
      if (link.parentElement.matches(".exhibitions-menu-item, .portfolio-menu-item")) return;

      event.preventDefault();
      resetMobileSubmenus();
      if (mobileNavigationTimer) {
        window.clearTimeout(mobileNavigationTimer);
      }
      const pagePreload = document.createElement("link");
      pagePreload.rel = "prefetch";
      pagePreload.href = link.href;
      document.head.append(pagePreload);
      if (menuButton) {
        menuButton.setAttribute("aria-expanded", "false");
      }
      homeMenu.classList.remove("is-open", "hover-open");
      mobileNavigationTimer = window.setTimeout(() => {
        mobileNavigationTimer = 0;
        window.location.assign(link.href);
      }, 5000);
    });

    menuWrap.addEventListener("pointerenter", () => {
      if (mobileMenuQuery.matches) return;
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
      if (mobileMenuQuery.matches) return;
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
