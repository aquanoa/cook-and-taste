window.addEventListener("DOMContentLoaded", () => {
  loadRecipes();

  const filterButton = document.querySelector("a[href='#filter']");
  if (filterButton) {
    filterButton.addEventListener("click", (e) => {
      e.preventDefault();
      const dropdown = document.getElementById("categoryFilter");
      dropdown.style.display =
        dropdown.style.display === "none" ? "inline" : "none";
    });
  }

  const dropdown = document.getElementById("categoryFilter");
  const searchInput = document.getElementById("searchInput");

  function getFilters() {
    const category = dropdown?.value || "";
    const query = searchInput?.value.trim().toLowerCase() || ""; //trim() to remove leading/trailing spaces

    return { category, query };
  }

  if (dropdown) {
    dropdown.addEventListener("change", () => {
      const { category, query } = getFilters();
      loadRecipes(category, query);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const { category, query } = getFilters();
      loadRecipes(category, query);
    });
  }
});

function loadRecipes(category = "", query = "") {
  fetch("/recipes")
    .then((res) => res.json())
    .then((data) => {
      const container = document.getElementById("recipeList");
      container.innerHTML = "";

      let filtered = data;

      if (category) {
        filtered = filtered.filter((recipe) => recipe.category === category);
      }

      if (query) {
        filtered = filtered.filter((recipe) =>
          recipe.title.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (filtered.length === 0) {
        container.textContent = "No recipes found.";
        return;
      }

      filtered.forEach((recipe) => {
        const div = document.createElement("div");
        div.classList.add("recipe-card");
        if (recipe.favorite) {
          div.classList.add("favorite-recipe");
        }

        div.innerHTML = `
    <div class="card-content">
      ${recipe.image ? `<img src="${recipe.image}" alt="${recipe.title}">` : ""}
      <div class="text-block">
        <strong>${recipe.title}</strong> (${recipe.cuisine})<br>
        Category: ${recipe.category}<br>
        Time: ${recipe.time}<br>
      </div>
      <div class="button-block">
        <button class="view-btn" data-id="${recipe.id}">View</button>
        <button class="fav-btn ${recipe.favorite ? "saved" : "add"}" data-id="${
          recipe.id
        }">
  ${recipe.favorite ? "★ In Favorites" : "☆ To Favorites"}
</button>
      </div>
    </div>
  `;
        container.appendChild(div);
      });

      attachFavoriteHandlers();
      attachViewHandlers();
    })
    .catch((error) => {
      console.error("Error loading recipes:", error);
    });
}

function attachFavoriteHandlers() {
  document.querySelectorAll(".fav-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      fetch(`/recipes/${id}`)
        .then((res) => res.json())
        .then((recipe) => {
          recipe.favorite = !recipe.favorite;

          return fetch(`/recipes/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(recipe),
          });
        })
        .then(() => loadRecipes());
    });
  });
}

function attachViewHandlers() {
  document.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      fetch(`/recipes/${id}`)
        .then((res) => res.json())
        .then((recipe) => {
          const popup = document.getElementById("detailsPopup");
          const popupContent = document.getElementById("popupContent");

          popupContent.innerHTML = `
  <div class="popup-layout">
    <div class="popup-img-container">
      <img src="${recipe.image}" alt="${recipe.title}" />
    </div>
    <div class="popup-text">
      <h3>${recipe.title}</h3>
      <p><strong>Cuisine:</strong> ${recipe.cuisine}</p>
      <p><strong>Category:</strong> ${recipe.category}</p>
      <p><strong>Time:</strong> ${recipe.time}</p>
      <p><strong>Servings:</strong> ${recipe.servings}</p>
      <p><strong>Ingredients:</strong><br> ${recipe.ingredients
        .map((i) => `• ${i}`)
        .join("<br>")}</p>
    </div>
  </div>

  <div class="popup-instructions">
    <p><strong>Instructions:</strong><br> ${recipe.instructions}</p>
  </div>

  <button id="closePopup" class="popup-close-button">Close</button>
`;

          popup.classList.add("show");

          // "Close"
          document
            .getElementById("closePopup")
            .addEventListener("click", () => {
              popup.classList.remove("show");
            });
          // "X"
          const cross = document.getElementById("popupCloseCross");
          if (cross) {
            cross.addEventListener("click", () => {
              popup.classList.remove("show");
            });
          }
        });
    });
  });
}
