(() => {
  const main = document.querySelector("main");
  if (!main) return;

  const photos = Array.from(main.querySelectorAll("img:not([data-no-lightbox])"));
  const placeholders = Array.from(
    main.querySelectorAll(".portfolio-photo-placeholder, .interoception-photo-placeholder")
  );
  if (photos.length === 0 && placeholders.length === 0) return;

  const dialog = document.createElement("dialog");
  dialog.className = "photo-lightbox";
  dialog.setAttribute("aria-label", "Enlarged photograph");

  const closeButton = document.createElement("button");
  closeButton.className = "photo-lightbox-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close enlarged photograph");
  closeButton.innerHTML = "&times;";

  const previousButton = document.createElement("button");
  previousButton.className = "photo-lightbox-nav photo-lightbox-prev";
  previousButton.type = "button";
  previousButton.setAttribute("aria-label", "View previous photograph");
  previousButton.innerHTML = '<span class="photo-lightbox-arrow" aria-hidden="true"></span>';

  const nextButton = document.createElement("button");
  nextButton.className = "photo-lightbox-nav photo-lightbox-next";
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "View next photograph");
  nextButton.innerHTML = '<span class="photo-lightbox-arrow" aria-hidden="true"></span>';

  const lightboxImage = document.createElement("img");
  lightboxImage.className = "photo-lightbox-image";
  lightboxImage.alt = "";

  const lightboxCaption = document.createElement("p");
  lightboxCaption.className = "photo-lightbox-caption";
  lightboxCaption.hidden = true;

  const lightboxMedia = document.createElement("div");
  lightboxMedia.className = "photo-lightbox-media";
  lightboxMedia.append(lightboxImage, lightboxCaption);

  const alignLightboxMedia = () => {
    if (lightboxImage.hidden || !dialog.open) return;
    lightboxMedia.style.width = "auto";
    const imageWidth = lightboxImage.getBoundingClientRect().width;
    if (imageWidth > 0) {
      lightboxMedia.style.width = `${imageWidth}px`;
    }
  };
  lightboxImage.addEventListener("load", alignLightboxMedia);
  window.addEventListener("resize", alignLightboxMedia);

  const lightboxPlaceholder = document.createElement("div");
  lightboxPlaceholder.className = "photo-lightbox-placeholder";
  lightboxPlaceholder.hidden = true;
  lightboxPlaceholder.innerHTML = "Photo placeholder<br>6000 x 4000 px";

  dialog.append(closeButton, previousButton, nextButton, lightboxMedia, lightboxPlaceholder);
  document.body.append(dialog);

  photos.forEach((photo) => {
    photo.classList.add("photo-lightbox-trigger");
    if (photo.closest("button, a")) return;

    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.setAttribute(
      "aria-label",
      photo.alt ? `Open larger view of ${photo.alt}` : "Open larger view of photograph"
    );
  });

  const findPhoto = (target) => {
    if (!(target instanceof Element)) return null;

    const image = target.closest("img");
    if (image && main.contains(image) && !image.hasAttribute("data-no-lightbox")) {
      return image;
    }

    const control = target.closest("button, a");
    const controlImage = control ? control.querySelector("img") : null;
    return controlImage && main.contains(controlImage) && !controlImage.hasAttribute("data-no-lightbox")
      ? controlImage
      : null;
  };

  let currentPhotoIndex = -1;

  const updateNavigation = () => {
    previousButton.hidden = currentPhotoIndex <= 0;
    nextButton.hidden = currentPhotoIndex < 0 || currentPhotoIndex >= photos.length - 1;
  };

  const openPhoto = (photo) => {
    currentPhotoIndex = photos.indexOf(photo);
    lightboxImage.hidden = false;
    lightboxPlaceholder.hidden = true;
    lightboxMedia.style.width = "auto";
    lightboxImage.src = photo.dataset.lightboxSrc || photo.currentSrc || photo.src;
    lightboxImage.alt = photo.alt;
    const item = photo.closest(".portfolio-photo-item");
    const caption = (item && item.dataset.caption) || photo.dataset.lightboxCaption || "";
    const captionHref = photo.dataset.lightboxCaptionHref;
    lightboxCaption.replaceChildren();
    if (captionHref) {
      const captionLink = document.createElement("a");
      captionLink.href = captionHref;
      captionLink.textContent = caption;
      lightboxCaption.append(captionLink);
    } else {
      lightboxCaption.textContent = caption;
    }
    lightboxCaption.hidden = !caption;
    lightboxMedia.hidden = false;
    updateNavigation();
    if (!dialog.open) dialog.showModal();
    requestAnimationFrame(alignLightboxMedia);
  };

  const openPlaceholder = () => {
    lightboxImage.hidden = true;
    lightboxCaption.hidden = true;
    lightboxMedia.hidden = true;
    lightboxPlaceholder.hidden = false;
    currentPhotoIndex = -1;
    updateNavigation();
    dialog.showModal();
  };

  previousButton.addEventListener("click", () => {
    if (currentPhotoIndex > 0) openPhoto(photos[currentPhotoIndex - 1]);
  });

  nextButton.addEventListener("click", () => {
    if (currentPhotoIndex >= 0 && currentPhotoIndex < photos.length - 1) {
      openPhoto(photos[currentPhotoIndex + 1]);
    }
  });

  let touchStart = null;
  lightboxImage.addEventListener("touchstart", (event) => {
    if (
      !window.matchMedia("(max-width: 600px)").matches
      || !dialog.open
      || lightboxImage.hidden
      || event.touches.length !== 1
    ) {
      touchStart = null;
      return;
    }

    touchStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }, { passive: true });

  lightboxImage.addEventListener("touchend", (event) => {
    if (
      !touchStart
      || !window.matchMedia("(max-width: 600px)").matches
      || !dialog.open
      || lightboxImage.hidden
      || event.changedTouches.length !== 1
    ) {
      touchStart = null;
      return;
    }

    const deltaX = event.changedTouches[0].clientX - touchStart.x;
    const deltaY = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    if (deltaX < 0 && currentPhotoIndex < photos.length - 1) {
      openPhoto(photos[currentPhotoIndex + 1]);
    } else if (deltaX > 0 && currentPhotoIndex > 0) {
      openPhoto(photos[currentPhotoIndex - 1]);
    }
  }, { passive: true });

  lightboxImage.addEventListener("touchcancel", () => {
    touchStart = null;
  }, { passive: true });

  main.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const placeholder = event.target.closest(
      ".portfolio-photo-placeholder, .interoception-photo-placeholder"
    );
    if (placeholder && main.contains(placeholder)) {
      openPlaceholder();
      return;
    }

    const photo = findPhoto(event.target);
    if (!photo) return;

    if (event.target.closest("a")) {
      event.preventDefault();
    }
    openPhoto(photo);
  });

  main.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const photo = event.target;
    if (!(photo instanceof HTMLImageElement) || photo.closest("button, a")) return;

    event.preventDefault();
    openPhoto(photo);
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) {
      dialog.close();
      return;
    }
    if (!dialog.open) return;
    if (event.key === "ArrowLeft" && currentPhotoIndex > 0) {
      openPhoto(photos[currentPhotoIndex - 1]);
    }
    if (event.key === "ArrowRight" && currentPhotoIndex >= 0 && currentPhotoIndex < photos.length - 1) {
      openPhoto(photos[currentPhotoIndex + 1]);
    }
  });
})();
