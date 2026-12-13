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
  ];

  const main = document.querySelector("[data-portfolio-year]");
  const grid = main && main.querySelector(".portfolio-photo-grid");
  if (!main || !grid) return;

  const selectedYear = main.dataset.portfolioYear;
  const selectedArtworks = selectedYear === "all"
    ? artworks
    : artworks.filter((artwork) => String(artwork.year) === selectedYear);

  const fragment = document.createDocumentFragment();
  selectedArtworks.forEach((artwork) => {
    const figure = document.createElement("figure");
    figure.className = "portfolio-photo-item";
    figure.dataset.caption = artwork.caption;
    figure.dataset.year = String(artwork.year);

    const image = document.createElement("img");
    image.className = "portfolio-photo-image";
    image.src = artwork.src;
    image.alt = artwork.alt;

    figure.append(image);
    fragment.append(figure);
  });

  grid.insertBefore(fragment, grid.firstChild);
})();
