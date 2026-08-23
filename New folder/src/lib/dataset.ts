// Deterministic realistic e-commerce dataset generator (1,200+ transactions, 2024-2026)

export interface Order {
  orderId: string;
  orderDate: string; // ISO yyyy-mm-dd
  customerId: string;
  customerName: string;
  gender: "Male" | "Female";
  age: number;
  city: string;
  state: string;
  region: string;
  productId: string;
  productName: string;
  category: string;
  subCategory: string;
  quantity: number;
  unitPrice: number;
  sales: number;
  discount: number;
  profit: number;
  paymentMethod: string;
  orderStatus: string;
  customerSegment: string;
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20260816);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rnd() * arr.length)]!;
const between = (a: number, b: number) => a + rnd() * (b - a);
const round2 = (n: number) => Math.round(n * 100) / 100;

const REGIONS: Record<string, { state: string; cities: string[] }[]> = {
  North: [
    { state: "Delhi", cities: ["New Delhi", "Dwarka", "Rohini"] },
    { state: "Punjab", cities: ["Ludhiana", "Amritsar"] },
    { state: "Uttar Pradesh", cities: ["Lucknow", "Noida", "Kanpur"] },
  ],
  South: [
    { state: "Karnataka", cities: ["Bengaluru", "Mysuru"] },
    { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore"] },
    { state: "Telangana", cities: ["Hyderabad", "Warangal"] },
    { state: "Kerala", cities: ["Kochi", "Trivandrum"] },
  ],
  East: [
    { state: "West Bengal", cities: ["Kolkata", "Howrah"] },
    { state: "Odisha", cities: ["Bhubaneswar", "Cuttack"] },
    { state: "Bihar", cities: ["Patna", "Gaya"] },
  ],
  West: [
    { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur"] },
    { state: "Gujarat", cities: ["Ahmedabad", "Surat"] },
    { state: "Rajasthan", cities: ["Jaipur", "Udaipur"] },
  ],
};

interface ProductDef {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  price: number;
  margin: number;
}

const CATALOG: ProductDef[] = [
  ["Electronics", "Mobiles", "Galaxy S24 Smartphone", 68999, 0.14],
  ["Electronics", "Mobiles", "iPhone 15 Smartphone", 79999, 0.11],
  ["Electronics", "Mobiles", "Redmi Note 13", 17999, 0.16],
  ["Electronics", "Laptops", "MacBook Air M3", 114999, 0.1],
  ["Electronics", "Laptops", "Dell Inspiron 15", 54999, 0.13],
  ["Electronics", "Laptops", "HP Pavilion x360", 62999, 0.12],
  ["Electronics", "Audio", "Sony WH-1000XM5", 26999, 0.22],
  ["Electronics", "Audio", "boAt Airdopes 141", 1299, 0.35],
  ["Electronics", "Accessories", "Anker 65W Charger", 2499, 0.3],
  ["Electronics", "Accessories", "Logitech MX Master 3S", 8999, 0.27],
  ["Furniture", "Chairs", "Ergonomic Office Chair", 12999, 0.24],
  ["Furniture", "Chairs", "Wooden Dining Chair", 4499, 0.21],
  ["Furniture", "Tables", "Study Desk Oak", 8999, 0.19],
  ["Furniture", "Tables", "Coffee Table Walnut", 6999, 0.18],
  ["Furniture", "Storage", "5-Shelf Bookcase", 5499, 0.16],
  ["Furniture", "Furnishings", "Table Lamp Brass", 1899, 0.32],
  ["Fashion", "Men's Wear", "Slim Fit Denim Jeans", 2299, 0.4],
  ["Fashion", "Men's Wear", "Cotton Formal Shirt", 1499, 0.42],
  ["Fashion", "Women's Wear", "Printed Kurta Set", 1999, 0.44],
  ["Fashion", "Women's Wear", "Wrap Midi Dress", 2799, 0.41],
  ["Fashion", "Footwear", "Running Shoes Pro", 3999, 0.36],
  ["Fashion", "Footwear", "Leather Loafers", 3499, 0.33],
  ["Home & Kitchen", "Appliances", "Air Fryer 4.5L", 7499, 0.2],
  ["Home & Kitchen", "Appliances", "Mixer Grinder 750W", 4299, 0.22],
  ["Home & Kitchen", "Cookware", "Nonstick Cookware Set", 3299, 0.26],
  ["Home & Kitchen", "Decor", "Ceramic Vase Set", 1299, 0.38],
  ["Beauty", "Skincare", "Vitamin C Serum", 899, 0.5],
  ["Beauty", "Skincare", "SPF 50 Sunscreen", 649, 0.48],
  ["Beauty", "Haircare", "Argan Hair Oil", 749, 0.46],
  ["Sports", "Fitness", "Adjustable Dumbbell Set", 6999, 0.23],
  ["Sports", "Fitness", "Yoga Mat Pro", 1499, 0.37],
  ["Sports", "Outdoor", "Trekking Backpack 45L", 3899, 0.29],
  ["Books", "Business", "Data Analytics Handbook", 899, 0.28],
  ["Books", "Fiction", "The Midnight Library", 499, 0.3],
].map(([category, subCategory, name, price, margin], i) => ({
  id: `P-${String(i + 1).padStart(4, "0")}`,
  name: name as string,
  category: category as string,
  subCategory: subCategory as string,
  price: price as number,
  margin: margin as number,
}));

const FIRST = [
  "Aarav","Vivaan","Aditya","Ishaan","Kabir","Rohan","Arjun","Karan","Ananya","Diya",
  "Aadhya","Meera","Sara","Nisha","Priya","Riya","Neha","Kavya","Rahul","Sneha",
  "Manish","Pooja","Vikram","Tanya","Siddharth","Ritika","Harsh","Anjali","Dev","Isha",
];
const LAST = [
  "Sharma","Verma","Patel","Reddy","Nair","Iyer","Gupta","Mehta","Singh","Chopra",
  "Bose","Das","Kulkarni","Joshi","Malhotra","Rao","Banerjee","Kapoor",
];

const PAYMENTS = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cash on Delivery", "Wallet"];
const SEGMENTS = ["Consumer", "Corporate", "Home Office"];
const STATUSES = ["Delivered", "Delivered", "Delivered", "Delivered", "Shipped", "Pending", "Cancelled", "Returned"];

interface CustomerDef {
  id: string;
  name: string;
  gender: "Male" | "Female";
  age: number;
  city: string;
  state: string;
  region: string;
  segment: string;
}

function buildCustomers(n: number): CustomerDef[] {
  const regionKeys = Object.keys(REGIONS);
  const out: CustomerDef[] = [];
  for (let i = 0; i < n; i++) {
    const region = pick(regionKeys);
    const place = pick(REGIONS[region]!);
    const gender = rnd() > 0.48 ? "Male" : "Female";
    out.push({
      id: `C-${String(i + 1).padStart(4, "0")}`,
      name: `${pick(FIRST)} ${pick(LAST)}`,
      gender,
      age: Math.floor(between(19, 65)),
      city: pick(place.cities),
      state: place.state,
      region,
      segment: rnd() < 0.6 ? "Consumer" : pick(SEGMENTS),
    });
  }
  return out;
}

const START = new Date(Date.UTC(2024, 0, 1)).getTime();
const END = new Date(Date.UTC(2026, 7, 16)).getTime();

function seasonalDate(): Date {
  // slight upward trend + festive-season weighting
  let t = rnd();
  t = Math.pow(t, 0.85); // skew toward recent
  const d = new Date(START + t * (END - START));
  const m = d.getUTCMonth();
  if ((m === 9 || m === 10) && rnd() < 0.25) d.setUTCDate(Math.min(28, d.getUTCDate()));
  return d;
}

function generate(count: number): Order[] {
  const customers = buildCustomers(320);
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    // returning-customer bias: 45% of orders come from the first 90 customers
    const c = rnd() < 0.45 ? customers[Math.floor(rnd() * 90)]! : pick(customers);
    const p = rnd() < 0.35 ? CATALOG[Math.floor(rnd() * 10)]! : pick(CATALOG);
    const date = seasonalDate();
    const quantity = p.price > 20000 ? (rnd() < 0.85 ? 1 : 2) : Math.floor(between(1, 6));
    const unitPrice = round2(p.price * between(0.95, 1.06));
    const discountOptions = [0, 0, 0.05, 0.1, 0.15, 0.2, 0.3];
    const discount = pick(discountOptions);
    const revenue = unitPrice * quantity;
    const sales = round2(revenue * (1 - discount));
    // margin shrinks as discount grows
    const effMargin = p.margin - discount * 0.9 + between(-0.03, 0.03);
    const profit = round2(sales * effMargin);
    const status = pick(STATUSES);
    orders.push({
      orderId: `ORD-${String(100000 + i)}`,
      orderDate: date.toISOString().slice(0, 10),
      customerId: c.id,
      customerName: c.name,
      gender: c.gender,
      age: c.age,
      city: c.city,
      state: c.state,
      region: c.region,
      productId: p.id,
      productName: p.name,
      category: p.category,
      subCategory: p.subCategory,
      quantity,
      unitPrice,
      sales,
      discount,
      profit: status === "Cancelled" || status === "Returned" ? round2(-Math.abs(profit) * 0.35) : profit,
      paymentMethod: pick(PAYMENTS),
      orderStatus: status,
      customerSegment: c.segment,
    });
  }
  return orders.sort((a, b) => a.orderDate.localeCompare(b.orderDate));
}

export const ORDERS: Order[] = generate(1200);

export const CATEGORIES = Array.from(new Set(ORDERS.map((o) => o.category))).sort();
export const REGION_LIST = Array.from(new Set(ORDERS.map((o) => o.region))).sort();
export const SEGMENT_LIST = Array.from(new Set(ORDERS.map((o) => o.customerSegment))).sort();
export const PRODUCT_LIST = Array.from(new Set(ORDERS.map((o) => o.productName))).sort();
export const DATE_MIN = ORDERS[0]!.orderDate;
export const DATE_MAX = ORDERS[ORDERS.length - 1]!.orderDate;