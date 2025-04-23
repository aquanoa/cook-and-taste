document.addEventListener("DOMContentLoaded", () => {
  fetch("/recipes")
    .then((res) => res.json())
    .then((data) => {
      const container = document.getElementById("favoritesList");
      container.innerHTML = "";

      const favorites = data.filter((recipe) => recipe.favorite === true);

      if (favorites.length === 0) {
        container.innerHTML = "<p>No favorite recipes found.</p>";
        return;
      }

      favorites.forEach((recipe) => {
        const div = document.createElement("div");
        div.classList.add("recipe-card");

        div.innerHTML = `
          <div class="card-content">
            ${
              recipe.image
                ? `<img src="${recipe.image}" alt="${recipe.title}">`
                : ""
            }
            <div class="text-block">
              <strong>${recipe.title}</strong><br>
              Cuisine: ${recipe.cuisine}<br>
              Category: ${recipe.category}<br>
              Time: ${recipe.time}<br>
              Servings: ${recipe.servings}<br>
              <strong>Ingredients:</strong><br>
              ${recipe.ingredients.map((i) => `• ${i}`).join("<br>")}<br><br>
              <strong>Instructions:</strong><br>
              ${recipe.instructions}
            </div>
            <div class="button-block">
              <button class="remove-fav-btn" data-id="${
                recipe.id
              }">Remove from Favorites</button>
            </div>
          </div>
        `;

        container.appendChild(div);
      });

      attachRemoveHandlers();
    });
});

function attachRemoveHandlers() {
  document.querySelectorAll(".remove-fav-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      fetch(`/recipes/${id}`)
        .then((res) => res.json())
        .then((recipe) => {
          recipe.favorite = false;

          return fetch(`/recipes/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(recipe),
          });
        })
        .then(() => location.reload());
    });
  });
}
