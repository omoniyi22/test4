const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();

const DATA_PATH = path.join(__dirname, '../../data/items.json');

let cache = null;
let lastUpdated = 0;

function computeStats(items) {
  const total = items.length;
  const averagePrice = total ? (items.reduce((s, i) => s + (i.price || 0), 0) / total) : 0;

  // per-category breakdown
  const byCategory = items.reduce((acc, item) => {
    const cat = item.category ? String(item.category) : 'Uncategorized';
    if (!acc[cat]) acc[cat] = { count: 0, totalPrice: 0 };
    acc[cat].count += 1;
    acc[cat].totalPrice += (item.price || 0);
    return acc;
  }, {});

  // convert totals to averagePrice per category
  const categoryStats = Object.fromEntries(
    Object.entries(byCategory).map(([cat, { count, totalPrice }]) => [
      cat,
      {
        count,
        averagePrice: count ? (totalPrice / count) : 0
      }
    ])
  );

  return { total, averagePrice, categoryStats };
}

router.get('/', async (req, res, next) => {
  try {
    const stat = await fs.stat(DATA_PATH);
    const fileModified = stat.mtimeMs;

    if (cache && fileModified === lastUpdated) {
      return res.json(cache);
    }

    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);

    cache = computeStats(items);
    lastUpdated = fileModified;

    res.json(cache);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
