const express = require('express');
const app = express();

// Enable CORS for all routes
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Health check endpoint
app.get('/api/ping', (req, res) => {
  res.json({ status: 'ok' });
});

// Mock pantry data
app.get('/api/pantry', (req, res) => {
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
      },
      {
        id: 3,
        name: "Bread",
        quantity: 2,
        unit: "loaves",
        expiryDate: "2024-01-08",
        category: "Bakery"
      }
    ]
  });
});

// Mock recipes data
app.get('/api/recipes', (req, res) => {
  res.json({
    recipes: [
      {
        id: 1,
        name: "Apple Pie",
        ingredients: ["Apples", "Flour", "Sugar", "Butter"],
        instructions: "Mix ingredients and bake at 350°F for 45 minutes"
      },
      {
        id: 2,
        name: "French Toast",
        ingredients: ["Bread", "Eggs", "Milk", "Butter"],
        instructions: "Dip bread in egg mixture and fry until golden"
      }
    ]
  });
});

// Mock meal plans
app.get('/api/meal-plans', (req, res) => {
  res.json({
    plans: [
      {
        id: 1,
        day: "Monday",
        meals: ["Breakfast: Oatmeal", "Lunch: Salad", "Dinner: Pasta"]
      }
    ]
  });
});

// Mock shopping list
app.get('/api/shopping-list', (req, res) => {
  res.json({
    items: [
      { id: 1, name: "Bananas", quantity: 6, unit: "pieces", checked: false },
      { id: 2, name: "Chicken", quantity: 1, unit: "kg", checked: false },
      { id: 3, name: "Rice", quantity: 2, unit: "kg", checked: true }
    ]
  });
});

const PORT = process.env.PORT || 8080;
const HOST = '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`✅ EcoFridge API running on http://${HOST}:${PORT}`);
  console.log('📡 Available endpoints:');
  console.log(`   GET http://${HOST}:${PORT}/api/ping`);
  console.log(`   GET http://${HOST}:${PORT}/api/pantry`);
  console.log(`   GET http://${HOST}:${PORT}/api/recipes`);
  console.log(`   GET http://${HOST}:${PORT}/api/meal-plans`);
  console.log(`   GET http://${HOST}:${PORT}/api/shopping-list`);
  console.log('\n🚀 Server will keep running until you stop it with Ctrl+C');
});
