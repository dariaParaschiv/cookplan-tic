const express = require('express');
const { db } = require('../firestore');

const router = express.Router();

// GET /api/categories — toate categoriile, ordonate după nume
router.get('/', async (req, res, next) => {
  try {
    const snapshot = await db.collection('categories').orderBy('name').get();
    const categories = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(categories);
  } catch (err) {
    next(err);
  }
});

// GET /api/categories/:id — o singură categorie după ID
router.get('/:id', async (req, res, next) => {
  try {
    const doc = await db.collection('categories').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Categoria nu a fost găsită.' });
    }
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;