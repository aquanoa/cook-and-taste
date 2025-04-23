const express = require("express");
const fs = require("fs");
const app = express();
const fileUpload = require("express-fileupload");
app.use(fileUpload());
const PORT = 3000;

const dataFile = "./data/recipes.json";

app.use(express.static("public"));
app.use(express.json());

function readData() {
  const json = fs.readFileSync(dataFile, "utf8");
  return JSON.parse(json);
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// GET all recipes
app.get("/recipes", (req, res) => {
  const recipes = readData();
  res.json(recipes);
});

// GET one recipe by ID
app.get("/recipes/:id", (req, res) => {
  const id = Number(req.params.id);
  const recipes = readData();
  const recipe = recipes.find((r) => r.id === id);
  recipe ? res.json(recipe) : res.status(404).send("Not found");
});

// POST new recipe
app.post("/recipes", (req, res) => {
  const recipes = readData();
  const newRecipe = { ...req.body };
  if (!newRecipe.id) {
    newRecipe.id = Date.now();
  }

  recipes.push(newRecipe);
  writeData(recipes);
  res.status(201).json(newRecipe);
});

// PUT update recipe
app.put("/recipes/:id", (req, res) => {
  const id = Number(req.params.id);
  const recipes = readData();
  const index = recipes.findIndex((r) => r.id === id);
  if (index !== -1) {
    recipes[index] = { ...recipes[index], ...req.body };
    writeData(recipes);
    res.json(recipes[index]);
  } else {
    res.status(404).send("Not found");
  }
});

// DELETE recipe
app.delete("/recipes/:id", (req, res) => {
  const id = Number(req.params.id);
  const recipes = readData();
  const updated = recipes.filter((r) => r.id !== id);
  writeData(updated);
  res.sendStatus(204);
});

const path = require("path");

app.post("/upload", (req, res) => {
  if (!req.files || !req.files.image) {
    return res.status(400).send("No file uploaded.");
  }

  const image = req.files.image;
  const uploadPath = path.join(__dirname, "public", "images", image.name);

  image.mv(uploadPath, (err) => {
    if (err) {
      console.error("File upload error:", err);
      return res.status(500).send("Error uploading file.");
    }

    res.json({ filename: image.name });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
