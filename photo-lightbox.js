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

  const lightboxImage = document.createElement("img");
  lightboxImage.className = "photo-lightbox-image";
  lightboxImage.alt = "";

  const lightboxPlaceholder = document.createElement("div");
  lightboxPlaceholder.className = "photo-lightbox-placeholder";
  lightboxPlaceholder.hidden = true;
  lightboxPlaceholder.innerHTML = "Photo placeholder<br>6000 x 4000 px";

  dialog.append(closeButton, lightboxImage, lightboxPlaceholder);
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

  const openPhoto = (photo) => {
    lightboxImage.hidden = false;
    lightboxPlaceholder.hidden = true;
    lightboxImage.src = photo.currentSrc || photo.src;
    lightboxImage.alt = photo.alt;
    dialog.showModal();
  };

  const openPlaceholder = () => {
    lightboxImage.hidden = true;
    lightboxPlaceholder.hidden = false;
    dialog.showModal();
  };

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
    }
  });
})();
