require('dotenv').config();
const { faker } = require('@faker-js/faker');
const { db } = require('./firestore');

const INITIAL_CATEGORIES = [
  { name: 'Paste & Risotto', icon: '🍝', description: 'Rețete italiene rapide și cremoase' },
  { name: 'Salate & Bowl-uri', icon: '🥗', description: 'Preparate proaspete, ușoare și hrănitoare' },
  { name: 'Deserturi Rapide', icon: '🍰', description: 'Dulciuri simple, gata în câteva minute' },
  { name: 'Supe Creme', icon: '🥣', description: 'Supe calde și reconfortante de sezon' },
  { name: 'Mic Dejun', icon: '🍳', description: 'Idei energizante pentru începutul zilei' },
];

const DIFFICULTIES = ['ușor', 'mediu', 'greu'];
const UNITS = ['g', 'ml', 'linguri', 'buc'];

async function seed(recipeCount = 20) {
  const batch = db.batch();

  // 1. Creăm mai întâi categoriile
  const createdCategories = INITIAL_CATEGORIES.map((cat) => {
    const ref = db.collection('categories').doc();
    batch.set(ref, {
      ...cat,
      createdAt: new Date().toISOString(),
    });
    return { id: ref.id, name: cat.name };
  });

  // 2. Creăm rețetele cu o copie denormalizată a categoriei: { id, name }
  for (let i = 0; i < recipeCount; i++) {
    const category = faker.helpers.arrayElement(createdCategories);
    const ingredientCount = faker.number.int({ min: 3, max: 6 });

    const ingredients = Array.from({ length: ingredientCount }, () => ({
      name: faker.food.ingredient(),
      amount: faker.number.int({ min: 1, max: 300 }),
      unit: faker.helpers.arrayElement(UNITS),
    }));

    const recipeRef = db.collection('recipes').doc();
    batch.set(recipeRef, {
      title: faker.food.dish(),
      category, // denormalizare: păstrăm { id, name } direct în document
      prepMinutes: faker.number.int({ min: 10, max: 60 }),
      difficulty: faker.helpers.arrayElement(DIFFICULTIES),
      servings: faker.number.int({ min: 1, max: 6 }),
      nutrition: {
        calories: faker.number.int({ min: 180, max: 750 }),
        costLei: faker.number.int({ min: 10, max: 55 }),
      },
      ingredients,
      steps: faker.food.description(),
      likesCount: faker.number.int({ min: 0, max: 40 }),
      createdBy: 'seed',
      createdAt: new Date().toISOString(),
    });
  }

  await batch.commit();
  console.log(`Seed reușit! Categorii: ${createdCategories.length}, Rețete: ${recipeCount}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Eroare la seed:', err);
    process.exit(1);
  });