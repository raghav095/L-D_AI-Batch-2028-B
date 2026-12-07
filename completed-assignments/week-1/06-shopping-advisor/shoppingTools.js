import { tool } from "langchain";
import * as z from "zod";

export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

/**
 * Safely parses RAM strings like "16GB" into numeric GB; returns null when absent.
 */
export function parseRamGB(ram) {
  if (typeof ram !== "string") return null;
  const match = ram.trim().match(/^(\d+)\s*gb$/i);
  return match ? Number(match[1]) : null;
}

function formatProductRecord(product) {
  return {
    ...product,
    currency: "INR",
    inStock: product.stock > 0,
    ramGB: parseRamGB(product.ram),
  };
}

function findProductMatches(productName) {
  const normalized = productName.trim().toLowerCase();
  if (!normalized) return [];
  const exact = products.filter((p) => p.name.toLowerCase() === normalized);
  if (exact.length > 0) return exact;
  return products.filter((p) => p.name.toLowerCase().includes(normalized));
}

export function searchProduct(productName) {
  if (typeof productName !== "string" || !productName.trim()) {
    return { found: false, message: "productName must be a non-empty string." };
  }
  const matches = findProductMatches(productName);
  if (matches.length === 0) {
    return {
      found: false,
      query: productName.trim(),
      message: `No product found matching "${productName.trim()}".`,
    };
  }
  return {
    found: true,
    count: matches.length,
    products: matches.map(formatProductRecord),
  };
}

const CATEGORY_ALIASES = {
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  accessory: "accessories",
  peripherals: "accessories",
};

export function filterProducts({ category, maxPrice, minRamGB }) {
  if (typeof category !== "string" || !category.trim()) {
    return { count: 0, products: [], error: "category must be a non-empty string." };
  }
  const rawCategory = category.trim().toLowerCase();
  const normalizedCategory = CATEGORY_ALIASES[rawCategory] || rawCategory;

  const matches = products
    .filter((p) => {
      const matchesCategory =
        normalizedCategory === "all" || p.category.toLowerCase() === normalizedCategory;

      const matchesPrice = maxPrice === undefined || p.price <= maxPrice;

      let matchesRam = true;
      if (minRamGB !== undefined) {
        const ramGB = parseRamGB(p.ram);
        matchesRam = ramGB !== null && ramGB >= minRamGB;
      }

      return matchesCategory && matchesPrice && matchesRam;
    })
    .map(formatProductRecord);

  return {
    count: matches.length,
    currency: "INR",
    products: matches,
  };
}

export function checkStock(productName) {
  if (typeof productName !== "string" || !productName.trim()) {
    return { found: false, inStock: false, message: "productName must be a non-empty string." };
  }
  const matches = findProductMatches(productName);
  if (matches.length === 0) {
    return {
      found: false,
      inStock: false,
      query: productName.trim(),
      message: `No product found matching "${productName.trim()}".`,
    };
  }
  return {
    found: true,
    items: matches.map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      inStock: p.stock > 0,
      status: p.stock > 0 ? "In stock" : "Out of stock",
    })),
  };
}

export function calculateBundleCost({ items, budget }) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, message: "items must be a non-empty array." };
  }

  const aggregatedById = new Map();
  const missingProducts = [];

  for (const item of items) {
    const matches = findProductMatches(item.productName);
    if (matches.length !== 1) {
      missingProducts.push(item.productName);
      continue;
    }
    const product = matches[0];
    const existing = aggregatedById.get(product.id);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      aggregatedById.set(product.id, { product, quantity: item.quantity });
    }
  }

  if (missingProducts.length > 0) {
    return {
      valid: false,
      currency: "INR",
      missingProducts,
      message: `Could not uniquely resolve products: ${missingProducts.join(", ")}.`,
    };
  }

  const lineItems = [];
  const outOfStockOrInsufficient = [];
  let totalCost = 0;

  for (const { product, quantity } of aggregatedById.values()) {
    const subtotal = product.price * quantity;
    totalCost += subtotal;

    if (product.stock < quantity) {
      outOfStockOrInsufficient.push({
        name: product.name,
        requested: quantity,
        available: product.stock,
      });
    }

    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal,
      availableStock: product.stock,
      inStockForQuantity: product.stock >= quantity,
    });
  }

  const result = {
    valid: true,
    currency: "INR",
    lineItems,
    totalCost,
    allItemsInStock: outOfStockOrInsufficient.length === 0,
    insufficientStockItems: outOfStockOrInsufficient,
  };

  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = totalCost <= budget;
    result.remainingBudget = budget - totalCost;
  }

  return result;
}

export const searchProductTool = tool(
  async ({ productName }) => {
    console.log("[Shopping Tool Called] search_product:", JSON.stringify({ productName }));
    return JSON.stringify(searchProduct(productName));
  },
  {
    name: "search_product",
    description:
      "Retrieve internal store details (price in INR, stock, category, RAM) for a product by name.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1, "productName must be non-empty")
        .describe("Exact or partial name of the product in the store catalog."),
    }),
  }
);

export const filterProductsTool = tool(
  async ({ category, maxPrice, minRamGB }) => {
    console.log(
      "[Shopping Tool Called] filter_products:",
      JSON.stringify({ category, maxPrice, minRamGB })
    );
    return JSON.stringify(filterProducts({ category, maxPrice, minRamGB }));
  },
  {
    name: "filter_products",
    description:
      "Filter internal store products by category (e.g., 'laptop', 'accessories', or 'all'), optional inclusive maxPrice in INR, and optional minimum RAM in GB. Returns matching products including stock counts.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe("Product category such as 'laptop', 'accessories', or 'all'."),
      maxPrice: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional inclusive maximum price in INR."),
      minRamGB: z
        .number()
        .finite()
        .positive()
        .optional()
        .describe("Optional minimum RAM requirement in GB (e.g., 16)."),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    console.log("[Shopping Tool Called] check_stock:", JSON.stringify({ productName }));
    return JSON.stringify(checkStock(productName));
  },
  {
    name: "check_stock",
    description: "Check whether a store product is currently in stock and how many units remain.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Product name to check availability for."),
    }),
  }
);

export const calculateBundleCostTool = tool(
  async ({ items, budget }) => {
    console.log(
      "[Shopping Tool Called] calculate_bundle_cost:",
      JSON.stringify({ items, budget })
    );
    return JSON.stringify(calculateBundleCost({ items, budget }));
  },
  {
    name: "calculate_bundle_cost",
    description:
      "Calculate the combined INR cost of multiple selected store products and check stock availability and optional budget fit.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1),
            quantity: z.number().int().positive(),
          })
        )
        .min(1)
        .describe("List of selected products and positive integer quantities."),
      budget: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional maximum budget in INR."),
    }),
  }
);

export const customShoppingTools = [
  searchProductTool,
  filterProductsTool,
  checkStockTool,
  calculateBundleCostTool,
];
