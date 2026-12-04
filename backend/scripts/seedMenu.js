import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Menu from '../models/Menu.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const initialDishes = [
  {
    name: "Navaratna Shahi Korma",
    category: "Signature Curries",
    description: "A royal Mughal dish prepared with nine jewel-like vegetables, dried fruits, and nuts in a rich, velvety cashew gravy.",
    price: 360,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
    prepTime: "20 mins",
    isVeg: true,
    isChefSpecial: true,
    rating: 4.9,
    isAvailable: true
  },
  {
    name: "Paneer Butter Masala",
    category: "Signature Curries",
    description: "Handcrafted cottage cheese cubes simmered in a silky, slow-cooked tomato and butter makhani gravy infused with kasuri methi.",
    price: 320,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
    prepTime: "18 mins",
    isVeg: true,
    isChefSpecial: true,
    rating: 4.8,
    isAvailable: true
  },
  {
    name: "Dal Makhani Grand Heritage",
    category: "Signature Curries",
    description: "Whole black lentils slow-cooked overnight for 16 hours over charcoal, finished with churned butter and fresh organic cream.",
    price: 280,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
    prepTime: "15 mins",
    isVeg: true,
    isChefSpecial: false,
    rating: 4.9,
    isAvailable: true
  },
  {
    name: "Subz Hyderabadi Dum Biryani",
    category: "Rice Specialties",
    description: "Aromatic aged basmati rice layered with garden vegetables, saffron milk, whole spices, and caramelized onions, dum-cooked to perfection.",
    price: 340,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    prepTime: "25 mins",
    isVeg: true,
    isChefSpecial: true,
    rating: 4.9,
    isAvailable: true
  },
  {
    name: "Garlic Butter Naan Basket (3 Pcs)",
    category: "Clay Oven & Breads",
    description: "Traditional tandoor-baked leavened flatbread brushed generously with fragrant garlic butter and fresh cilantro.",
    price: 150,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
    prepTime: "10 mins",
    isVeg: true,
    isChefSpecial: false,
    rating: 4.7,
    isAvailable: true
  },
  {
    name: "Kashmiri Malai Kofta",
    category: "Signature Curries",
    description: "Crispy paneer and potato dumplings stuffed with khoya and raisins, served in a delicately spiced saffron cream reduction.",
    price: 350,
    image: "https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=800&q=80",
    prepTime: "22 mins",
    isVeg: true,
    isChefSpecial: false,
    rating: 4.8,
    isAvailable: true
  },
  {
    name: "Lasooni Palak Paneer",
    category: "Signature Curries",
    description: "Fresh tender spinach puréed with tempered garlic, ginger, and cumin, cooked with soft artisanal paneer cubes.",
    price: 310,
    image: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=800&q=80",
    prepTime: "18 mins",
    isVeg: true,
    isChefSpecial: false,
    rating: 4.7,
    isAvailable: true
  },
  {
    name: "Kesari Shahi Gulab Jamun (2 Pcs)",
    category: "Traditional Desserts",
    description: "Warm golden milk-solid dumplings soaked in pure rose and cardamom-infused saffron sugar syrup, garnished with pistachios.",
    price: 160,
    image: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
    prepTime: "10 mins",
    isVeg: true,
    isChefSpecial: false,
    rating: 4.9,
    isAvailable: true
  }
];

export const seedMenu = async (force = false) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    const count = await Menu.countDocuments();
    if (count > 0 && !force) {
      console.log(`[Seed] Menu collection already has ${count} items. Skipping initial seed.`);
      return;
    }

    if (force) {
      await Menu.deleteMany({});
      console.log('[Seed] Existing menu items cleared.');
    }

    const created = await Menu.insertMany(initialDishes);
    console.log(`[Seed] Successfully seeded ${created.length} royal menu items into restaurantDB!`);
  } catch (error) {
    console.error(`[Seed] Error seeding menu: ${error.message}`);
    throw error;
  }
};

// If run directly from terminal
if (process.argv[1]?.endsWith('seedMenu.js')) {
  const force = process.argv.includes('--force');
  seedMenu(force)
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
