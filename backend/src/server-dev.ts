import express from "express";
import cors from "cors";
import { json, urlencoded } from "express";

const app = express();

app.use(cors());
app.use(json());
app.use(urlencoded({ extended: true }));

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// API routes
app.get("/api/ping", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/pantry", (req, res) => {
  const userId = req.headers['x-user-id'] || 'demo-user';
  res.json({
    items: [
      {
        id: 1,
        name: "Apples",
        quantity: 5,
        unit: "pieces",
        expiryDate: "2024-01-15",
        category: "Fruits"
      },
      {
        id: 2,
        name: "Milk",
        quantity: 1,
        unit: "liter",
        expiryDate: "2024-01-10",
        category: "Dairy"
      }
    ]
  });
});

app.get("/api/recipes", (_req, res) => {
  res.json({
    recipes: [
      {
        id: 1,
        name: "Apple Pie",
        ingredients: ["Apples", "Flour", "Sugar"],
        instructions: "Mix ingredients and bake"
      }
    ]
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`EcoFridge API (dev mode) listening on http://localhost:${PORT}`);
  console.log("Running without database connection for frontend testing");
});
