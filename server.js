const groceryDB = require("./db/groceryDB.json");
const writeFile = require("./writeFile");
const express = require("express");
const { v4: uuid } = require("uuid");
const PORT = 2468;
const app = express();

app.use(express.json());

// CREATE Grocery
app.post("/create-grocery", async (req, res) => {
  const { storeName, goods, unitPrice, quantity } = req.body;

  if (!storeName) {
    return res.status(400).json({ message: "Please enter store name" });
  }
  if (!goods) {
    return res.status(400).json({ message: "Please enter goods name" });
  }
  if (!unitPrice) {
    return res.status(400).json({ message: "Please enter unit price" });
  }
  if (!quantity) {
    return res.status(400).json({ message: "Please enter quantity" });
  }

  // Extract numeric quantity for calculation
  const qtyNumber = parseFloat(quantity) || 0;
  const priceNumber = parseFloat(unitPrice) || 0;

  const totalPrice = (qtyNumber * priceNumber).toFixed(2);
  const isAvailable = qtyNumber > 0;

  const grocery = {
    id: uuid(),
    storeName,
    goods,
    unitPrice: parseFloat(unitPrice).toFixed(2),
    quantity,
    totalPrice,
    isAvailable,
  };

  groceryDB.push(grocery);
  await writeFile(groceryDB);

  res.status(201).json({
    message: "Grocery item created successfully",
    data: grocery,
  });
});

// READ - All Groceries
app.get("/all-groceries", (req, res) => {
  if (groceryDB.length === 0) {
    return res.status(404).json({ message: "No groceries found" });
  }

  res.status(200).json({
    message: "All grocery items",
    total: groceryDB.length,
    data: groceryDB,
  });
});

// READ - One Grocery
app.get("/grocery/:id", (req, res) => {
  const { id } = req.params;
  const grocery = groceryDB.find((item) => item.id === id);

  if (!grocery) {
    return res.status(404).json({ message: "Grocery item not found" });
  }

  res.status(200).json({
    message: "Grocery item found",
    data: grocery,
  });
});

// UPDATE Grocery
app.put("/update-grocery/:id", async (req, res) => {
  const { storeName, goods, unitPrice, quantity } = req.body;
  const { id } = req.params;

  const grocery = groceryDB.find((item) => item.id === id);

  if (!grocery) {
    return res.status(404).json({ message: "Grocery item not found" });
  }

  const qtyNumber = parseFloat(quantity ?? grocery.quantity) || 0;
  const priceNumber = parseFloat(unitPrice ?? grocery.unitPrice) || 0;
  const totalPrice = (qtyNumber * priceNumber).toFixed(2);
  const isAvailable = qtyNumber > 0;

  const updatedGrocery = {
    ...grocery,
    storeName: storeName ?? grocery.storeName,
    goods: goods ?? grocery.goods,
    unitPrice: unitPrice ? parseFloat(unitPrice).toFixed(2) : grocery.unitPrice,
    quantity: quantity ?? grocery.quantity,
    totalPrice,
    isAvailable,
  };

  const index = groceryDB.findIndex((item) => item.id === id);
  groceryDB[index] = updatedGrocery;
  await writeFile(groceryDB);

  res.status(200).json({
    message: "Grocery item updated successfully",
    data: updatedGrocery,
  });
});

// DELETE Grocery
app.delete("/delete-grocery/:id", async (req, res) => {
  const { id } = req.params;
  const index = groceryDB.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Grocery item not found" });
  }

  const deletedGrocery = groceryDB.splice(index, 1);
  await writeFile(groceryDB);

  res.status(200).json({
    message: "Grocery item deleted successfully",
    data: deletedGrocery[0],
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
