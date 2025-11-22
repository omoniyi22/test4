const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Read file asynchronously
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

// Write file asynchronously
async function writeData(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

/**
 * GET /api/items
 * Query params:
 *  - page (default 1)
 *  - limit (default 10)
 *  - q (search in name)
 *  - category (single value or comma-separated list)
 */
router.get('/', async (req, res, next) => {
  try {
    let { page = 1, limit = 10, q, category } = req.query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;

    const data = await readData();
    let results = data;

    // Filter by name search
    if (q) {
      const term = q.toLowerCase();
      results = results.filter(item =>
        item.name.toLowerCase().includes(term)
      );
    }

    // Filter by category (support comma separated list)
    if (category) {
      // allow "Electronics" or "electronics,furniture"
      const cats = category
        .split(',')
        .map(c => c.trim().toLowerCase())
        .filter(c => c.length > 0);

      if (cats.length > 0) {
        results = results.filter(item =>
          item.category && cats.includes(String(item.category).toLowerCase())
        );
      }
    }

    // Pagination
    const total = results.length;
    const start = (page - 1) * limit;
    const paginated = results.slice(start, start + limit);

    res.json({
      page,
      limit,
      total,
      items: paginated
    });

  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id, 10));

    if (!item) {
      const error = new Error('Item not found');
      error.status = 404;
      throw error;
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const item = req.body;

    // Basic validation (now includes category)
    if (!item.name || item.price == null || !item.category) {
      const error = new Error("Missing 'name', 'price', or 'category'");
      error.status = 400;
      throw error;
    }

    const data = await readData();
    item.id = Date.now();
    data.push(item);
    await writeData(data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
