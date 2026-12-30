const express = require('express');
const { db } = require('../firestore');

const router = express.Router();

// GET /api/recipes — toate rețetele, cu filtrare și sortare opționale
router.get('/', async (req, res, next) => {
  try {
    const { categoryId, difficulty, maxMinutes, search, sortBy, sortDir } = req.query;

    // Filtrăm după categoria denormalizată direct în Firestore
    let query = db.collection('recipes');
    if (categoryId) {
      query = query.where('category.id', '==', categoryId);
    }

    const snapshot = await query.get();
    let recipes = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Filtrări suplimentare (evităm nevoia de indecși compoziți în Firestore)
    if (difficulty) {
      recipes = recipes.filter((r) => r.difficulty === difficulty);
    }
    if (maxMinutes) {
      const limit = Number(maxMinutes);
      if (!Number.isNaN(limit) && limit > 0) {
        recipes = recipes.filter((r) => r.prepMinutes <= limit);
      }
    }
    if (search) {
      const term = search.toLowerCase().trim();
      recipes = recipes.filter((r) => r.title.toLowerCase().includes(term));
    }

    // Sortare după criteriul ales
    const dir = sortDir === 'desc' ? -1 : 1;
    const getSortValue = (r, field) => {
      if (field === 'calories') return r.nutrition?.calories ?? 0;
      if (field === 'costLei') return r.nutrition?.costLei ?? 0;
      if (field === 'likesCount') return r.likesCount ?? 0;
      if (field === 'prepMinutes') return r.prepMinutes ?? 0;
      return (r.title || '').toLowerCase();
    };

    if (sortBy) {
      recipes.sort((a, b) => {
        const valA = getSortValue(a, sortBy);
        const valB = getSortValue(b, sortBy);
        if (valA < valB) return -1 * dir;
        if (valA > valB) return 1 * dir;
        return 0;
      });
    }

    res.status(200).json(recipes);
  } catch (err) {
    next(err);
  }
});

// GET /api/recipes/:id — o singură citire Firestore datorită denormalizării
router.get('/:id', async (req, res, next) => {
  try {
    const doc = await db.collection('recipes').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Rețeta nu a fost găsită.' });
    }
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;