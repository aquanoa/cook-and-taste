document.addEventListener("DOMContentLoaded", () => {
  loadRecipes();

  function getFilters() {
    const category = document.getElementById("categoryFilter")?.value || "";
    const query =
      document.getElementById("searchInput")?.value.trim().toLowerCase() || "";
    return { category, query };
  }

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const { category, query } = getFilters();
      loadRecipes(query, category);
    });
  }

  const categoryFilter = document.getElementById("categoryFilter");
  if (categoryFilter) {
    categoryFilter.addEventListener("change", () => {
      const { category, query } = getFilters();
      loadRecipes(query, category);
    });
  }
});

document.getElementById("recipeForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const imageFile = document.getElementById("imageFile");

  const newRecipe = {
    title: document.getElementById("title").value,
    category: document.getElementById("category").value,
    cuisine: document.getElementById("cuisine").value,
    time: document.getElementById("time").value,
    servings: document.getElementById("servings").value,
    image: document.getElementById("image").value,
    ingredients: document
      .getElementById("ingredients")
      .value.split(",")
      .map((i) => i.trim()),
    instructions: document.getElementById("instructions").value,
  };

  const form = document.getElementById("recipeForm");
  const editId = form.dataset.editId;

  if (editId) {
    // UPDATE
    fetch(`/recipes/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRecipe),
    }).then(() => {
      form.reset();
      delete form.dataset.editId;
      document.querySelector("button[type='submit']").textContent =
        "Add Recipe";
      loadRecipes();
    });
  } else {
    // ADD
    newRecipe.id = Date.now();

    const formData = new FormData();
    formData.append("image", imageFile.files[0]);

    fetch("/upload", {
      method: "POST",
      body: formData,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Image upload failed");
        }
        return res.json();
      })
      .then((data) => {
        newRecipe.image = "images/" + data.filename;

        return fetch("/recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newRecipe),
        });
      })
      .then(() => {
        form.reset();
        loadRecipes();
      })
      .catch((err) => {
        alert("Error: " + err.message);
      });
  }
});

function loadRecipes(query = "", category = "") {
  fetch("/recipes")
    .then((res) => res.json())
    .then((data) => {
      const container = document.getElementById("recipeList");
      container.innerHTML = "";

      let filtered = data;

      if (query) {
        filtered = filtered.filter((recipe) =>
          recipe.title.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (category) {
        filtered = filtered.filter(
          (recipe) => recipe.category.toLowerCase() === category.toLowerCase()
        );
      }

      filtered.forEach((recipe) => {
        const div = document.createElement("div");
        div.classList.add("recipe-card");
        div.innerHTML = `
  <strong>${recipe.title}</strong><br>
  Cuisine: ${recipe.cuisine}<br>
  Category: ${recipe.category}<br>
  Time: ${recipe.time}<br>
  Servings: ${recipe.servings}<br>

  <div class="button-group">
  <button class="view-btn" data-id="${recipe.id}">View</button>
  <button class="edit-btn" data-id="${recipe.id}">Edit</button>
  <button class="delete-btn" data-id="${recipe.id}">Delete</button>
</div>


  <div class="details" style="display: none; margin-top: 10px;">
  ${
    recipe.image
      ? `<img src="${recipe.image}" alt="${recipe.title}" style="max-width: 100%; height: auto; margin-bottom: 10px;">`
      : ""
  }
  <strong>Ingredients:</strong><br>
  ${recipe.ingredients.map((i) => `• ${i}`).join("<br>")}<br><br>
  <strong>Instructions:</strong><br>
  ${recipe.instructions}
</div>
`;
        container.appendChild(div);
      });

      attachDeleteHandlers();
      attachEditHandlers();
      attachViewHandlers();
      addThumbnails();
    });
}

function attachDeleteHandlers() {
  document.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;
      fetch(`/recipes/${id}`, { method: "DELETE" }).then(() => loadRecipes());
    });
  });
}

function attachEditHandlers() {
  document.querySelectorAll(".edit-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      fetch(`/recipes/${id}`)
        .then((res) => res.json())
        .then((recipe) => {
          document.getElementById("title").value = recipe.title;
          document.getElementById("category").value = recipe.category;
          document.getElementById("cuisine").value = recipe.cuisine;
          document.getElementById("time").value = recipe.time;
          document.getElementById("image").value = recipe.image || "";
          document.getElementById("ingredients").value =
            recipe.ingredients.join(", ");
          document.getElementById("instructions").value = recipe.instructions;

          document.getElementById("recipeForm").dataset.editId = recipe.id;
          document.querySelector("button[type='submit']").textContent =
            "Update Recipe";
          document.getElementById("cancelEditBtn").style.display =
            "inline-block";
          ("inline-block");
          $("#recipeForm").slideDown(300);
        });
    });
  });
}

document.getElementById("cancelEditBtn").addEventListener("click", () => {
  document.getElementById("recipeForm").reset();
  delete document.getElementById("recipeForm").dataset.editId;
  document.querySelector("button[type='submit']").textContent = "Add Recipe";
  document.getElementById("cancelEditBtn").style.display = "none";
});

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
            <h3>${recipe.title}</h3>
            ${
              recipe.image
                ? `<img src="${recipe.image}" alt="${recipe.title}" class="popup-img">`
                : ""
            }
            <p><strong>Cuisine:</strong> ${recipe.cuisine}</p>
            <p><strong>Category:</strong> ${recipe.category}</p>
            <p><strong>Time:</strong> ${recipe.time}</p>
            <p><strong>Servings:</strong> ${recipe.servings}</p>
            <p><strong>Ingredients:</strong><br> ${recipe.ingredients
              .map((i) => `• ${i}`)
              .join("<br>")}</p>
            <p><strong>Instructions:</strong><br> ${recipe.instructions}</p>
            <button id="closePopup">Close</button>
          `;

          popup.classList.add("show");

          document
            .getElementById("popupCloseCross")
            .addEventListener("click", () => {
              popup.classList.remove("show");
            });
          document
            .getElementById("closePopup")
            .addEventListener("click", () => {
              popup.classList.remove("show");
            });
        });
    });
  });
}

function attachDeleteHandlers() {
  document.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      const confirmed = confirm("Are you sure you want to delete this recipe?");
      if (!confirmed) return;

      fetch(`/recipes/${id}`, { method: "DELETE" }).then(() => loadRecipes());
    });
  });
}

function addThumbnails() {
  $(".recipe-card").each(function () {
    const imgUrl = $(this).find(".details img").attr("src");
    if (imgUrl && !$(this).find("img.thumb").length) {
      const thumb = $(
        '<img class="thumb" src="' + imgUrl + '" alt="Thumbnail">'
      );
      $(this).prepend(thumb);
    }
  });
}

$(document).ready(function () {
  $("#recipeForm").hide();

  $("#toggleForm").on("click", function () {
    $("#recipeForm").slideToggle(300);
  });
});
