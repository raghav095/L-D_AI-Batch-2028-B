import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import {
  calculateBundleCost,
  calculateBundleCostTool,
  checkStock,
  checkStockTool,
  filterProducts,
  filterProductsTool,
  parseRamGB,
  searchProduct,
  searchProductTool,
} from "../shoppingTools.js";
import { validateShoppingRequest } from "../shoppingService.js";

async function withServer(adviseShopping, fn) {
  const app = createApp(adviseShopping);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("parseRamGB and searchProduct handle laptops, accessories, and unknown items", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB("8GB"), 8);
  assert.equal(parseRamGB(undefined), null);

  const macbook = searchProduct("MacBook Air");
  assert.equal(macbook.found, true);
  assert.equal(macbook.products[0].price, 90000);
  assert.equal(macbook.products[0].inStock, true);

  const missing = searchProduct("PlayStation 5");
  assert.equal(missing.found, false);
});

test("filterProducts respects inclusive maxPrice, RAM filter, and stock metadata", () => {
  const under60k = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.equal(under60k.count, 3);
  const names = under60k.products.map((p) => p.name);
  assert.deepEqual(names, ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);

  const ram16Under60k = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.equal(ram16Under60k.count, 2);
  const dell = ram16Under60k.products.find((p) => p.name === "Dell Inspiron");
  assert.equal(dell.inStock, false);
  const asus = ram16Under60k.products.find((p) => p.name === "ASUS Vivobook");
  assert.equal(asus.inStock, true);

  const ramOnAccessories = filterProducts({ category: "accessories", minRamGB: 8 });
  assert.equal(ramOnAccessories.count, 0);

  const pluralLaptops = filterProducts({ category: "laptops", maxPrice: 45000 });
  assert.equal(pluralLaptops.count, 1);
  assert.equal(pluralLaptops.products[0].name, "Lenovo IdeaPad");

  const singularAccessory = filterProducts({ category: "accessory" });
  assert.equal(singularAccessory.count, 2);
});

test("checkStock and calculateBundleCost enforce stock and budget rules", () => {
  const dellStock = checkStock("Dell Inspiron");
  assert.equal(dellStock.found, true);
  assert.equal(dellStock.items[0].inStock, false);

  const bundle = calculateBundleCost({
    items: [
      { productName: "ASUS Vivobook", quantity: 1 },
      { productName: "Logitech Mouse", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 },
    ],
    budget: 60000,
  });
  assert.equal(bundle.valid, true);
  assert.equal(bundle.totalCost, 60000);
  assert.equal(bundle.withinBudget, true);
  assert.equal(bundle.remainingBudget, 0);
  assert.equal(bundle.allItemsInStock, true);

  const duplicateOverStock = calculateBundleCost({
    items: [
      { productName: "Logitech Mouse", quantity: 12 },
      { productName: "Logitech Mouse", quantity: 12 },
    ],
  });
  assert.equal(duplicateOverStock.valid, true);
  assert.equal(duplicateOverStock.allItemsInStock, false);
  assert.equal(duplicateOverStock.insufficientStockItems[0].requested, 24);
});

test("LangChain shopping tools validate Zod schemas", async () => {
  const s = JSON.parse(await searchProductTool.invoke({ productName: "ASUS Vivobook" }));
  assert.equal(s.found, true);

  const f = JSON.parse(
    await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })
  );
  assert.equal(f.count, 2);

  const c = JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" }));
  assert.equal(c.items[0].inStock, false);

  const b = JSON.parse(
    await calculateBundleCostTool.invoke({
      items: [{ productName: "Lenovo IdeaPad", quantity: 1 }],
      budget: 50000,
    })
  );
  assert.equal(b.totalCost, 45000);

  await assert.rejects(async () => {
    await filterProductsTool.invoke({ category: "laptop", maxPrice: -500 });
  });
});

test("POST /shopping/chat handles 400, 200, and 502", async () => {
  assert.equal(validateShoppingRequest({ prompt: "" }).valid, false);

  await withServer(
    async () => "ASUS Vivobook costs INR 55,000, has 16GB RAM, and is in stock.",
    async (baseUrl) => {
      const bad = await fetch(`${baseUrl}/shopping/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      assert.equal(bad.status, 400);

      const ok = await fetch(`${baseUrl}/shopping/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "Laptop within 60000 with at least 16GB RAM?",
        }),
      });
      assert.equal(ok.status, 200);
      const data = await ok.json();
      assert.match(data.response, /ASUS Vivobook/);
    }
  );

  await withServer(
    async () => {
      throw new Error("Upstream error");
    },
    async (baseUrl) => {
      const fail = await fetch(`${baseUrl}/shopping/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Price of MacBook Air?" }),
      });
      assert.equal(fail.status, 502);
    }
  );
});
