// Optional: Script to seed sample products
// Run this after backend starts: node backend/scripts/seedProducts.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Item = require('../models/Items');

const sampleProducts = [
  {
    itemsName: 'Classic Burger',
    itemsDescription: 'Juicy beef patty with lettuce, tomato, and special sauce',
    itemsPrice: 6500,
    available: true,
    category: 'Burgers'
  },
  {
    itemsName: 'Margherita Pizza',
    itemsDescription: 'Fresh mozzarella, tomatoes, and basil on thin crust',
    itemsPrice: 9000,
    available: true,
    category: 'Pizza'
  },
  {
    itemsName: 'Caesar Salad',
    itemsDescription: 'Crispy romaine lettuce with parmesan and croutons',
    itemsPrice: 4500,
    available: true,
    category: 'Salads'
  },
  {
    itemsName: 'Chicken Tacos',
    itemsDescription: 'Three soft tacos with grilled chicken and fresh toppings',
    itemsPrice: 7000,
    available: true,
    category: 'Mexican'
  },
  {
    itemsName: 'Sushi Platter',
    itemsDescription: 'Assorted fresh sushi rolls with wasabi and ginger',
    itemsPrice: 12000,
    available: true,
    category: 'Japanese'
  },
  {
    itemsName: 'Pasta Carbonara',
    itemsDescription: 'Creamy pasta with bacon, eggs, and parmesan',
    itemsPrice: 8000,
    available: true,
    category: 'Italian'
  },
  {
    itemsName: 'Grilled Salmon',
    itemsDescription: 'Atlantic salmon with roasted vegetables',
    itemsPrice: 13000,
    available: true,
    category: 'Seafood'
  },
  {
    itemsName: 'Chocolate Lava Cake',
    itemsDescription: 'Warm chocolate cake with molten center and ice cream',
    itemsPrice: 3500,
    available: true,
    category: 'Desserts'
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Clear existing products
    await Item.deleteMany({});
    console.log('Cleared existing products');

    // Insert sample products
    const inserted = await Item.insertMany(sampleProducts);
    console.log(`✅ Successfully added ${inserted.length} sample products!`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding products:', error.message);
    process.exit(1);
  }
}

seedProducts();
