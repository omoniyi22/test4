const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../src'); // <-- ensure this exists

const DATA_PATH = path.join(__dirname, '../../data/items.json');

// Reset data before each test
const initialData = [
  { id: 1, name: "Laptop Pro", category: "Electronics", price: 2499 },
  { id: 2, name: "Noise Cancelling Headphones", category: "Electronics", price: 399 },
  { id: 3, name: "Ultra-Wide Monitor", category: "Electronics", price: 999 },
  { id: 4, name: "Ergonomic Chair", category: "Furniture", price: 799 },
  { id: 5, name: "Standing Desk", category: "Furniture", price: 1199 }
];

beforeEach(async () => {
  await fs.writeFile(DATA_PATH, JSON.stringify(initialData, null, 2));
});

describe("GET /api/items", () => {

  test("returns paginated items", async () => {
    const res = await request(app).get("/api/items?page=1&limit=2");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(2);
    expect(res.body.total).toBe(5);
  });

  test("search filters by name", async () => {
    const res = await request(app).get("/api/items?q=desk");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
    expect(res.body.items[0].name).toBe("Standing Desk");
  });

  test("filters by category", async () => {
    const res = await request(app).get("/api/items?category=Furniture");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(2);
  });

  test("filters by multiple categories", async () => {
    const res = await request(app).get("/api/items?category=Electronics,Furniture");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(5);
  });

});

describe("GET /api/items/:id", () => {

  test("returns one item", async () => {
    const res = await request(app).get("/api/items/1");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Laptop Pro");
  });

  test("returns 404 for missing item", async () => {
    const res = await request(app).get("/api/items/999");

    expect(res.status).toBe(404);
  });

});

describe("POST /api/items", () => {

  test("creates a new item", async () => {
    const item = { name: "New Table", category: "Furniture", price: 200 };

    const res = await request(app)
      .post("/api/items")
      .send(item)
      .set("Content-Type", "application/json");

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
  });

  test("validates missing fields", async () => {
    const badItem = { name: "Oops" };

    const res = await request(app)
      .post("/api/items")
      .send(badItem)
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
  });

});
