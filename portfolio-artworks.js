(() => {
  const artworks = [
    {
      src: "Yellow .jpg",
      alt: "Yellow",
      year: 2025,
      caption: "Yellow, 2025. 8x8 Oil on Canvas.",
    },
    {
      src: "Blue.jpg",
      alt: "Blue",
      year: 2025,
      caption: "Blue, 2025. 19.75x19.75 Oil on Wood Panel.",
    },
    {
      src: "Red copy.jpg",
      alt: "Red",
      year: 2025,
      caption: "Red, 2025. 19.75x19.75 Oil on Wood Panel.",
    },
    {
      src: "Words Mean Nothing.jpg",
      alt: "Words Mean Nothing",
      year: 2026,
      caption: "Words Mean Nothing, 2026. Photography.",
    },
    {
      src: "Who are you watching copy.jpg",
      alt: "Who are you watching copy",
      year: 2026,
      caption: "Who are you watching copy, 2026. Photography.",
    },
    {
      src: "Please Remember Me .jpg",
      alt: "Please Remember Me",
      year: 2026,
      caption: "Please Remember Me, 2026. Photography.",
    },
    {
      src: "mourner.jpg",
      alt: "Mourner",
      year: 2026,
      caption: "Mourner, 2026. Photography.",
    },
    {
      src: "Intervention.jpg",
      alt: "Intervention",
      year: 2026,
      caption: "Intervention, 2026. Photography.",
    },
    {
      src: "I See You .jpg",
      alt: "I See You",
      year: 2026,
      caption: "I See You, 2026. Photography.",
    },
    {
      src: "Exposure .jpg",
      alt: "Exposure",
      year: 2026,
      caption: "Exposure, 2026. Photography.",
    },
    {
      src: "Cut.jpg",
      alt: "Cut",
      year: 2026,
      caption: "Cut, 2026. Photography.",
    },
    {
      src: "Becoming a Ghost in My Own Home.jpg",
      alt: "Becoming a Ghost in My Own Home",
      year: 2026,
      caption: "Becoming a Ghost in My Own Home, 2026. Photography.",
    },
    {
      src: "AutoDim.jpg",
      alt: "AutoDim",
      year: 2026,
      caption: "AutoDim, 2026. Photography.",
    },
  ];

  const main = document.querySelector("[data-portfolio-year]");
  const grid = main && main.querySelector(".portfolio-photo-grid");
  if (!main || !grid) return;

  const selectedYear = main.dataset.portfolioYear;
  const selectedArtworks = selectedYear === "all"
    ? artworks
    : artworks.filter((artwork) => String(artwork.year) === selectedYear);

  const fragment = document.createDocumentFragment();
  selectedArtworks.forEach((artwork, index) => {
    const figure = document.createElement("figure");
    figure.className = "portfolio-photo-item";
    figure.dataset.caption = artwork.caption;
    figure.dataset.year = String(artwork.year);

    const image = document.createElement("img");
    image.className = "portfolio-photo-image";
    image.loading = index < 3 ? "eager" : "lazy";
    image.decoding = "async";
    image.dataset.lightboxSrc = artwork.src;
    image.src = `optimized/${artwork.src}`;
    image.alt = artwork.alt;

    figure.append(image);
    fragment.append(figure);
  });

  grid.insertBefore(fragment, grid.firstChild);
})();
