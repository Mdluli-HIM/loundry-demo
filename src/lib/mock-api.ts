import type {
  ApiResponse,
  Customer,
  LaundryOrder,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentTiming,
  PriceRule,
  PricingMode,
  ServiceType,
  User,
} from "@/lib/types";

export type MockApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  params?: Record<string, unknown>;
};

export type MockApiResponse<T> = ApiResponse<T>;

type DemoUser = User & {
  password: string;
};

type MockDB = {
  users: DemoUser[];
  customers: Customer[];
  priceRules: PriceRule[];
  orders: LaundryOrder[];
};

type CreateCustomerPayload = {
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
};

type UpdateCustomerPayload = Partial<{
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
}>;

type CreatePriceRulePayload = {
  name: string;
  serviceType: ServiceType;
  pricingMode: PricingMode;
  pricePerKg?: number | null;
  fixedPrice?: number | null;
  pricePerItem?: number | null;
  minimumCharge?: number;
  description?: string | null;
  isActive?: boolean;
};

type CalculatePricePayload = {
  serviceType: ServiceType;
  weightKg?: number;
  quantity?: number;
  discount?: number;
};

type CreateOrderPayload = {
  customerId: string;
  serviceType: ServiceType;
  weightKg?: number;
  quantity?: number;
  discount?: number;
  itemsDescription?: string | null;
  specialInstructions?: string | null;
  paymentTiming: PaymentTiming;
  paymentMethod?: PaymentMethod;
  amountPaid?: number;
};

type UpdateOrderStatusPayload = {
  status: OrderStatus;
  note?: string | null;
  paymentMethod?: PaymentMethod;
};

type UpdateOrderPaymentPayload = {
  paymentTiming?: PaymentTiming;
  paymentMethod?: PaymentMethod;
  amountPaid?: number;
};

const STORAGE_KEY = "laundryflow-demo-db-v1";

const ADMIN_USER: DemoUser = {
  id: "usr_admin_001",
  name: "Admin User",
  email: "admin@laundryflow.co.za",
  password: "password123",
  role: "admin",
  isActive: true,
};

const STAFF_USER: DemoUser = {
  id: "usr_staff_001",
  name: "Naledi Staff",
  email: "staff@laundryflow.co.za",
  password: "password123",
  role: "staff",
  isActive: true,
};

const now = new Date();

function daysAgo(days: number, hour = 9, minute = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function hoursAgo(hours: number) {
  const date = new Date(now);
  date.setHours(date.getHours() - hours);
  return date.toISOString();
}

function addHours(dateString: string, hours: number) {
  const date = new Date(dateString);
  date.setHours(date.getHours() + hours);
  return date.toISOString();
}

function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

function normalizePhone(phone: string) {
  return phone.replace(/\s+/g, "").trim();
}

function roundMoney(value: number) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function success<T>({
  message,
  data,
  meta,
  statusCodeDelay = 120,
}: {
  message: string;
  data?: T;
  meta?: ApiResponse<T>["meta"];
  statusCodeDelay?: number;
}): Promise<ApiResponse<T>> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        status: "success",
        message,
        data,
        meta,
      });
    }, statusCodeDelay);
  });
}

function fail(message: string): never {
  throw new Error(message);
}

function getDateKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function generateOrderNumber(db: MockDB) {
  const dateKey = getDateKey();
  const todayCount = db.orders.filter((order) =>
    order.orderNumber.startsWith(`LF-${dateKey}`)
  ).length;

  return `LF-${dateKey}-${String(todayCount + 1).padStart(3, "0")}`;
}

function getCustomerSummary(db: MockDB, customerId: string) {
  const customer = db.customers.find((item) => item.id === customerId);

  if (!customer) {
    return {
      id: customerId,
      fullName: "Customer",
      phone: "—",
      email: null,
    };
  }

  return {
    id: customer.id,
    fullName: customer.fullName,
    phone: customer.phone,
    email: customer.email,
  };
}

function getPaymentStatus(totalPrice: number, amountPaid: number): PaymentStatus {
  if (amountPaid >= totalPrice) return "paid";
  if (amountPaid > 0) return "partial";
  return "unpaid";
}

function findActivePriceRule(db: MockDB, serviceType: ServiceType) {
  return db.priceRules.find(
    (rule) => rule.serviceType === serviceType && rule.isActive
  );
}

function calculateLaundryPrice({
  priceRule,
  weightKg,
  quantity = 1,
  discount = 0,
}: {
  priceRule: PriceRule;
  weightKg?: number;
  quantity?: number;
  discount?: number;
}) {
  let subtotal = 0;
  let calculationBasis = "";

  if (priceRule.pricingMode === "per_kg") {
    if (!weightKg || Number(weightKg) <= 0) {
      fail("Weight in kg is required for per kg pricing.");
    }

    subtotal = Number(weightKg) * Number(priceRule.pricePerKg);
    calculationBasis = `${weightKg}kg × R${priceRule.pricePerKg}`;
  }

  if (priceRule.pricingMode === "fixed") {
    subtotal = Number(priceRule.fixedPrice);
    calculationBasis = `Fixed price of R${priceRule.fixedPrice}`;
  }

  if (priceRule.pricingMode === "per_item") {
    if (!quantity || Number(quantity) <= 0) {
      fail("Quantity is required for per item pricing.");
    }

    subtotal = Number(quantity) * Number(priceRule.pricePerItem);
    calculationBasis = `${quantity} item(s) × R${priceRule.pricePerItem}`;
  }

  const minimumCharge = Number(priceRule.minimumCharge || 0);
  const minimumChargeApplied = minimumCharge > 0 && subtotal < minimumCharge;

  if (minimumChargeApplied) {
    subtotal = minimumCharge;
  }

  const safeDiscount = Math.max(Number(discount || 0), 0);
  const totalPrice = Math.max(subtotal - safeDiscount, 0);

  return {
    servicepe: priceRule.serviceType,
    serviceName: priceRule.name,
    pricingMode: priceRule.pricingMode,
    weightKg: weightKg ? Number(weightKg) : null,
    quantity: quantity ? Number(quantity) : null,
    calculationBasis,
    minimumCharge: roundMoney(minimumCharge),
    minimumChargeApplied,
    subtotal: roundMoney(subtotal),
    discount: roundMoney(safeDiscount),
    totalPrice: roundMoney(totalPrice),
  };
}

function seedCustomers(): Customer[] {
  return [
    {
      id: "cus_001",
      fullName: "Thabo Mokoena",
      phone: "0712345678",
      email: "thabo.mokoena@example.com",
      address: "Hatfield, Pretoria",
      notes: "Repeat customer. Prefers shirts folded separately.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(45),
      updatedAt: daysAgo(2),
    },
    {
      id: "cus_002",
      fullName: "Lerato Dlamini",
      phone: "0729876543",
      email: "lerato.d@example.com",
      address: "Menlyn, Pretoria",
      notes: "Uses express service during weekdays.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(39),
      updatedAt: daysAgo(1),
    },
    {
      id: "cus_003",
      fullName: "Ayesha Khan",
      phone: "0735551188",
      email: "ayesha.khan@example.com",
      address: "Rosebank, Johannesburg",
      notes: "Dry cleaning customer. Handle formal jackets carefully.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(32),
      updatedAt: daysAgo(3),
    },
    {
      id: "cus_004",
      fullName: "Sipho Ndlovu",
      phone: "0742223344",
      email: "sipho.ndlovu@example.com",
      address: "Midrand",
      notes: "Usually brings bedding and blankets.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(28),
      updatedAt: daysAgo(4),
    },
    {
      id: "cus_005",
      fullName: "Megan Jacobs",
      phone: "0821112233",
      email: "megan.jacobs@example.com",
      address: "Brooklyn, Pretoria",
      notes: "Requests no scented detergent.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(26),
      updatedAt: daysAgo(2),
    },
    {
      id: "cus_006",
      fullName: "Karabo Molefe",
      phone: "0834445566",
      email: "karabo.molefe@example.com",
      address: "Centurion",
      notes: "Sneaker cleaning customer. Call before collection.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(22),
      updatedAt: daysAgo(6),
    },
    {
      id: "cus_007",
      fullName: "Nomsa Nkosi",
      phone: "0847778899",
      email: "nomsa.nkosi@example.com",
      address: "Sandton",
      notes: "Pays by card. Often sends household laundry.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(18),
      updatedAt: daysAgo(1),
    },
    {
      id: "cus_008",
      fullName: "Daniel van Wyk",
      phone: "0813332211",
      email: "daniel.vw@example.com",
      address: "Waterkloof",
      notes: "Office shirts. Ironing required.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(16),
      updatedAt: daysAgo(2),
    },
    {
      id: "cus_009",
      fullName: "Zanele Buthelezi",
      phone: "0798887766",
      email: "zanele.b@example.com",
      address: "Sunnyside, Pretoria",
      notes: "Student customer. Usually pays cash on collection.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(12),
      updatedAt: daysAgo(3),
    },
    {
      id: "cus_010",
      fullName: "Peter Naidoo",
      phone: "0781212121",
      email: "peter.naidoo@example.com",
      address: "Fourways",
      notes: "Delivery requested for large bedding orders.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
    },
    {
      id: "cus_011",
      fullName: "Test Customer",
      phone: "0711111111",
      email: "test@example.com",
      address: "Pretoria",
      notes: "Demo profile for testing customer updates.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(1),
    },
    {
      id: "cus_012",
      fullName: "Test Customer Duplicate",
      phone: "0711111112",
      email: "duplicate@example.com",
      address: "Pretoria East",
      notes: "Edge case customer with unpaid and delayed laundry.",
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: daysAgo(5),
      updatedAt: hoursAgo(5),
    },
  ];
}

function seedPriceRules(): PriceRule[] {
  return [
    {
      id: "prc_001",
      name: "Wash and Fold",
      serviceType: "wash_and_fold",
      pricingMode: "per_kg",
      pricePerKg: 35,
      fixedPrice: null,
      pricePerItem: null,
      minimumCharge: 70,
      description: "Standard wash, dry and fold service charged per kg.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_002",
      name: "Wash Only",
      serviceType: "wash_only",
      pricingMode: "per_kg",
      pricePerKg: 25,
      fixedPrice: null,
      pricePerItem: null,
      minimumCharge: 60,
      description: "Wash only service for standard clothing.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_003",
      name: "Ironing",
      serviceType: "ironing",
      pricingMode: "per_item",
      pricePerKg: null,
      fixedPrice: null,
      pricePerItem: 15,
      minimumCharge: 45,
      description: "Ironing charged per clothing item.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_004",
      name: "Bedding and Blankets",
      serviceType: "blanket",
      pricingMode: "fixed",
      pricePerKg: null,
      fixedPrice: 120,
      pricePerItem: null,
      minimumCharge: 0,
      description: "Fixed bedding, duvet and blanket cleaning price.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_005",
      name: "Dry Cleaning",
      serviceType: "dry_cleaning",
      pricingMode: "per_item",
      pricePerKg: null,
      fixedPrice: null,
      pricePerItem: 85,
      minimumCharge: 85,
      description: "Dry cleaning for jackets, suits and delicate garments.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_006",
      name: "Express Laundry / Sneakers",
      serviceType: "other",
      pricingMode: "fixed",
      pricePerKg: null,
      fixedPrice: 150,
      pricePerItem: null,
      minimumCharge: 0,
      description: "Express laundry, sneakers and special-care items.",
      isActive: true,
      createdAt: daysAgo(40),
      updatedAt: daysAgo(2),
    },
    {
      id: "prc_007",
      name: "Old Wash and Fold Price",
      serviceType: "wash_and_fold",
      pricingMode: "per_kg",
      pricePerKg: 28,
      fixedPrice: null,
      pricePerItem: null,
      minimumCharge: 60,
      description: "Inactive previous wash and fold price.",
      isActive: false,
      createdAt: daysAgo(80),
      updatedAt: daysAgo(41),
    },
  ];
}

function makeOrder({
  id,
  orderNumber,
  customerId,
  serviceType,
  priceRule,
  status,
  weightKg,
  quantity = 1,
  itemsDescription,
  specialInstructions,
  checkedInAt,
  discount = 0,
  amountPaid = 0,
  paymentMethod = null,
  paymentTiming = "pay_later",
  staffNote,
}: {
  id: string;
  orderNumber: string;
  customerId: string;
  serviceType: ServiceType;
  priceRule: PriceRule;
  status: OrderStatus;
  weightKg?: number;
  quantity?: number;
  itemsDescription: string;
  specialInstructions?: string | null;
  checkedInAt: string;
  discount?: number;
  amountPaid?: number;
  paymentMethod?: PaymentMethod;
  paymentTiming?: PaymentTiming;
  staffNote?: string;
}): LaundryOrder {
  const calculation = calculateLaundryPrice({
    priceRule,
    weightKg,
    quantity,
    discount,
  });

  const safeAmountPaid =
    status === "collected" ? calculation.totalPrice : Math.min(amountPaid, calculation.totalPrice);

  const balanceDue = status === "collected" ? 0 : roundMoney(calculation.totalPrice - safeAmountPaid);
  const paymentStatus = status === "collected" ? "paid" : getPaymentStatus(calculation.totalPrice, safeAmountPaid);

  const washingStartedAt =
    ["washing", "drying", "folding", "ready_for_collection", "collected"].includes(status)
      ? addHours(checkedInAt, 1)
      : null;

  const dryingStartedAt =
    ["drying", "folding", "ready_for_collection", "collected"].includes(status)
      ? addHours(checkedInAt, 3)
      : null;

  const foldingStartedAt =
    ["folding", "ready_for_collection", "collected"].includes(status)
      ? addHours(checkedInAt, 5)
      : null;

  const readyAt =
    ["ready_for_collection", "collected"].includes(status)
      ? addHours(checkedInAt, 7)
      : null;

  const collectedAt = status === "collected" ? addHours(checkedInAt, 9) : null;
  const cancelledAt = status === "cancelled" ? addHours(checkedInAt, 2) : null;

  const statusSteps: OrderStatus[] = ["checked_in"];

  if (washingStartedAt) statusSteps.push("washing");
  if (dryingStartedAt) statusSteps.push("drying");
  if (foldingStartedAt) statusSteps.push("folding");
  if (readyAt) statusSteps.push("ready_for_collection");
  if (status === "collected") statusSteps.push("collected");
  if (status === "cancelled") statusSteps.push("cancelled");

  return {
    id,
    orderNumber,
    customer: customerId,
    serviceType,
    weightKg: weightKg || null,
    quantity,
    itemsDescription,
    specialInstructions: specialInstructions || null,
    status,
    statusHistory: statusSteps.map((step, index) => ({
      status: step,
      changedBy: index === 0 ? "usr_staff_001" : "usr_admin_001",
      changedAt:
        step === "checked_in"
          ? checkedInAt
          : step === "washing"
            ? washingStartedAt || checkedInAt
            : step === "drying"
              ? dryingStartedAt || checkedInAt
              : step === "folding"
                ? foldingStartedAt || checkedInAt
                : step === "ready_for_collection"
                  ? readyAt || checkedInAt
                  : step === "collected"
                    ? collectedAt || checkedInAt
                    : cancelledAt || checkedInAt,
      note:
        step === "checked_in"
          ? staffNote || "Laundry checked in."
          : step === "collected"
            ? "Customer collected the laundry and payment was confirmed."
            : `Order marked as ${step}.`,
    })),
    priceSnapshot: {
      priceRuleId: priceRule.id,
      serviceName: priceRule.name,
      pricingMode: priceRule.pricingMode,
      calculationBasis: calculation.calculationBasis,
      minimumCharge: calculation.minimumCharge,
      minimumChargeApplied: calculation.minimumChargeApplied,
    },
    subtotal: calculation.subtotal,
    discount: calculation.discount,
    totalPrice: calculation.totalPrice,
    paymentTiming: status === "collected" ? "pay_now" : paymentTiming,
    paymentMethod: status === "collected" ? paymentMethod || "cash" : paymentMethod,
    paymentStatus,
    amountPaid: roundMoney(safeAmountPaid),
    balanceDue,
    checkedInAt,
    washingStartedAt,
    dryingStartedAt,
    foldingStartedAt,
    readyAt,
    collectedAt,
    cancelledAt,
    createdAt: checkedInAt,
    updatedAt: status === "collected" ? collectedAt || checkedInAt : hoursAgo(2),
  };
}

function seedOrders(priceRules: PriceRule[]): LaundryOrder[] {
  const rule = (serviceType: ServiceType) => {
    const found = priceRules.find((item) => item.serviceType === serviceType && item.isActive);
    if (!found) throw new Error(`Missing seeded price rule for ${serviceType}`);
    return found;
  };

  return [
    makeOrder({
      id: "ord_001",
      orderNumber: "LF-20260529-001",
      customerId: "cus_012",
      serviceType: "wash_and_fold",
      priceRule: rule("wash_and_fold"),
      status: "ready_for_collection",
      weightKg: 12,
      itemsDescription: "Large mixed laundry bag, hoodies, jeans and towels.",
      specialInstructions: "Delayed order. Customer requested pickup reminder.",
      checkedInAt: hoursAgo(9),
      discount: 4.96,
      amountPaid: 0,
      staffNote: "Ready but not collected. Payment still outstanding.",
    }),
    makeOrder({
      id: "ord_002",
      orderNumber: "LF-20260529-002",
      customerId: "cus_007",
      serviceType: "wash_and_fold",
      priceRule: rule("wash_and_fold"),
      status: "washing",
      weightKg: 8.5,
      itemsDescription: "Household clothing and towels.",
      specialInstructions: "Use regular detergent.",
      checkedInAt: hoursAgo(4),
      amountPaid: 150,
      paymentMethod: "card",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_003",
      orderNumber: "LF-20260529-003",
      customerId: "cus_006",
      serviceType: "other",
      priceRule: rule("other"),
      status: "checked_in",
      quantity: 1,
      itemsDescription: "White sneakers, deep clean requested.",
      specialInstructions: "Do not machine dry.",
      checkedInAt: hoursAgo(1),
      amountPaid: 0,
    }),
    makeOrder({
      id: "ord_004",
      orderNumber: "LF-20260529-004",
      customerId: "cus_002",
      serviceType: "other",
      priceRule: rule("other"),
      status: "collected",
      quantity: 1,
      itemsDescription: "Express laundry same-day service.",
      specialInstructions: "Customer waited in store.",
      checkedInAt: hoursAgo(8),
      amountPaid: 150,
      paymentMethod: "cash",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_005",
      orderNumber: "LF-20260528-001",
      customerId: "cus_004",
      serviceType: "blanket",
      priceRule: rule("blanket"),
      status: "drying",
      quantity: 2,
      itemsDescription: "Two queen-size blankets.",
      specialInstructions: "Extra drying time required.",
      checkedInAt: daysAgo(1, 15, 40),
      amountPaid: 100,
      paymentMethod: "eft",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_006",
      orderNumber: "LF-20260528-002",
      customerId: "cus_008",
      serviceType: "ironing",
      priceRule: rule("ironing"),
      status: "ready_for_collection",
      quantity: 9,
      itemsDescription: "Office shirts and trousers for ironing.",
      specialInstructions: "Hang shirts after ironing.",
      checkedInAt: daysAgo(1, 11, 30),
      amountPaid: 45,
      paymentMethod: "card",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_007",
      orderNumber: "LF-20260528-003",
      customerId: "cus_003",
      serviceType: "dry_cleaning",
      priceRule: rule("dry_cleaning"),
      status: "folding",
      quantity: 3,
      itemsDescription: "Two blazers and one dress.",
      specialInstructions: "Handle delicate fabric carefully.",
      checkedInAt: daysAgo(1, 10, 20),
      amountPaid: 0,
    }),
    makeOrder({
      id: "ord_008",
      orderNumber: "LF-20260527-001",
      customerId: "cus_001",
      serviceType: "wash_and_fold",
      priceRule: rule("wash_and_fold"),
      status: "collected",
      weightKg: 6.2,
      itemsDescription: "Weekly laundry load.",
      specialInstructions: "Fold shirts separately.",
      checkedInAt: daysAgo(2, 9, 45),
      amountPaid: 217,
      paymentMethod: "card",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_009",
      orderNumber: "LF-20260527-002",
      customerId: "cus_005",
      serviceType: "wash_only",
      priceRule: rule("wash_only"),
      status: "cancelled",
      weightKg: 3.2,
      itemsDescription: "Small wash only bag.",
      specialInstructions: "Customer cancelled before washing.",
      checkedInAt: daysAgo(2, 13, 10),
      amountPaid: 0,
    }),
    makeOrder({
      id: "ord_010",
      orderNumber: "LF-20260526-001",
      customerId: "cus_010",
      serviceType: "blanket",
      priceRule: rule("blanket"),
      status: "collected",
      quantity: 3,
      itemsDescription: "Bedding bundle, duvet and blankets.",
      specialInstructions: "Delivery requested after collection confirmation.",
      checkedInAt: daysAgo(3, 8, 50),
      amountPaid: 360,
      paymentMethod: "eft",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_011",
      orderNumber: "LF-20260526-002",
      customerId: "cus_009",
      serviceType: "wash_and_fold",
      priceRule: rule("wash_and_fold"),
      status: "checked_in",
      weightKg: 4.1,
      itemsDescription: "Student laundry, mixed clothing.",
      specialInstructions: "Customer will pay cash later.",
      checkedInAt: daysAgo(3, 16, 5),
      amountPaid: 0,
    }),
    makeOrder({
      id: "ord_012",
      orderNumber: "LF-20260525-001",
      customerId: "cus_011",
      serviceType: "wash_only",
      priceRule: rule("wash_only"),
      status: "collected",
      weightKg: 2.4,
      itemsDescription: "Demo wash-only order.",
      specialInstructions: "Used for testing completed orders.",
      checkedInAt: daysAgo(4, 10, 10),
      amountPaid: 60,
      paymentMethod: "cash",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_013",
      orderNumber: "LF-20260525-002",
      customerId: "cus_001",
      serviceType: "ironing",
      priceRule: rule("ironing"),
      status: "collected",
      quantity: 12,
      itemsDescription: "Shirts and trousers.",
      specialInstructions: "Crease trousers.",
      checkedInAt: daysAgo(4, 12, 30),
      amountPaid: 180,
      paymentMethod: "card",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_014",
      orderNumber: "LF-20260524-001",
      customerId: "cus_002",
      serviceType: "wash_and_fold",
      priceRule: rule("wash_and_fold"),
      status: "collected",
      weightKg: 7.8,
      itemsDescription: "Express laundry.",
      specialInstructions: "Same-day pickup.",
      checkedInAt: daysAgo(5, 9, 15),
      amountPaid: 273,
      paymentMethod: "cash",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_015",
      orderNumber: "LF-20260523-001",
      customerId: "cus_003",
      serviceType: "dry_cleaning",
      priceRule: rule("dry_cleaning"),
      status: "ready_for_collection",
      quantity: 2,
      itemsDescription: "Suit jacket and formal pants.",
      specialInstructions: "Customer has not paid yet.",
      checkedInAt: daysAgo(6, 14, 25),
      amountPaid: 0,
    }),
    makeOrder({
      id: "ord_016",
      orderNumber: "LF-20260522-001",
      customerId: "cus_004",
      serviceType: "blanket",
      priceRule: rule("blanket"),
      status: "collected",
      quantity: 1,
      itemsDescription: "Large winter blanket.",
      specialInstructions: "Packed in clear bag.",
      checkedInAt: daysAgo(7, 11, 20),
      amountPaid: 120,
      paymentMethod: "cash",
      paymentTiming: "pay_now",
    }),
    makeOrder({
      id: "ord_017",
      orderNumber: "LF-20260521-001",
      customerId: "cus_006",
      serviceType: "other",
      priceRule: rule("other"),
      status: "cancelled",
      quantity: 1,
      itemsDescription: "Sneaker cleaning cancelled by customer.",
      specialInstructions: "Refunded deposit in store.",
      checkedInAt: daysAgo(8, 10, 0),
      amountPaid: 0,
    }),
    {
      ...makeOrder({
        id: "ord_018",
        orderNumber: "LF-20260520-001",
        customerId: "cus_012",
        serviceType: "wash_and_fold",
        priceRule: rule("wash_and_fold"),
        status: "collected",
        weightKg: 5,
        itemsDescription: "Older completed order with refund edge case.",
        specialInstructions: "Refunded after duplicate charge.",
        checkedInAt: daysAgo(9, 9, 0),
        amountPaid: 175,
        paymentMethod: "card",
        paymentTiming: "pay_now",
      }),
      paymentStatus: "refunded",
      amountPaid: 0,
      balanceDue: 0,
    },
  ];
}

function recalculateCustomerStats(db: MockDB) {
  db.customers = db.customers.map((customer) => {
    const customerOrders = db.orders.filter((order) => {
      const customerId =
        typeof order.customer === "string" ? order.customer : order.customer.id;

      return customerId === customer.id;
    });

    const totalOrders = customerOrders.length;
    const totalSpent = roundMoney(
      customerOrders.reduce((sum, order) => sum + Number(order.amountPaid || 0), 0)
    );
    const totalWeightKg = roundMoney(
      customerOrders.reduce((sum, order) => sum + Number(order.weightKg || 0), 0)
    );

    const latestOrder = [...customerOrders].sort(
      (a, b) =>
        new Date(b.checkedInAt).getTime() - new Date(a.checkedInAt).getTime()
    )[0];

    return {
      ...customer,
      totalOrders,
      totalSpent,
      totalWeightKg,
      lastVisitAt: latestOrder?.checkedInAt || customer.lastVisitAt,
    };
  });
}

function populateOrders(db: MockDB) {
  db.orders = db.orders.map((order) => {
    const customerId =
      typeof order.customer === "string" ? order.customer : order.customer.id;

    return {
      ...order,
      customer: getCustomerSummary(db, customerId),
    };
  });
}

function createSeedDB(): MockDB {
  const priceRules = seedPriceRules();
  const db: MockDB = {
    users: [ADMIN_USER, STAFF_USER],
    customers: seedCustomers(),
    priceRules,
    orders: seedOrders(priceRules),
  };

  recalculateCustomerStats(db);
  populateOrders(db);

  return db;
}

function readDB(): MockDB {
  if (typeof window === "undefined") {
    return createSeedDB();
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    const seeded = createSeedDB();
    writeDB(seeded);
    return seeded;
  }

  try {
    const db = JSON.parse(stored) as MockDB;
    recalculateCustomerStats(db);
    populateOrders(db);
    return db;
  } catch {
    const seeded = createSeedDB();
    writeDB(seeded);
    return seeded;
  }
}

function writeDB(db: MockDB) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function parseEndpoint(endpoint: string, params?: Record<string, unknown>) {
  const [pathOnly, queryString] = endpoint.split("?");
  const searchParams = new URLSearchParams(queryString || "");

  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  return {
    path: pathOnly,
    query: searchParams,
  };
}

function paginate<T>(items: T[], pageValue?: string | null, limitValue?: string | null) {
  const page = Math.max(Number(pageValue) || 1, 1);
  const limit = Math.min(Math.max(Number(limitValue) || 20, 1), 100);
  const skip = (page - 1) * limit;
  const results = items.slice(skip, skip + limit);
  const totalResults = items.length;
  const totalPages = Math.ceil(totalResults / limit) || 1;

  return {
    results,
    meta: {
      page,
      limit,
      totalPages,
      totalResults,
      results: results.length,
    },
  };
}

async function handleAuth<T>(path: string, method: string, body: unknown) {
  const db = readDB();

  if (method === "POST" && path === "/auth/login") {
    const payload = body as { email?: string; password?: string };

    const user = db.users.find(
      (item) =>
        item.email.toLowerCase() === String(payload.email || "").toLowerCase() &&
        item.password === payload.password
    );

    if (!user) {
      fail("Incorrect email or password");
    }

    const { password, ...safeUser } = user;

    return success<T>({
      message: "Logged in successfully",
      data: {
        token: "demo_laundryflow_token",
        user: safeUser,
      } as T,
    });
  }

  if (method === "GET" && path === "/auth/me") {
    const { password, ...safeUser } = db.users[0];

    return success<T>({
      message: "Current user retrieved successfully",
      data: {
        user: safeUser,
      } as T,
    });
  }

  fail(`Mock auth route not found: ${method} ${path}`);
}

async function handleCustomers<T>(path: string, method: string, query: URLSearchParams, body: unknown) {
  const db = readDB();

  if (method === "GET" && path === "/customers") {
    const search = query.get("search")?.toLowerCase() || "";
    const archived = query.get("archived") === "true";

    let customers = db.customers.filter((customer) => customer.isArchived === archived);

    if (search) {
      customers = customers.filter((customer) => {
        return (
          customer.fullName.toLowerCase().includes(search) ||
          customer.phone.toLowerCase().includes(search) ||
          String(customer.email || "").toLowerCase().includes(search)
        );
      });
    }

    customers = customers.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const paged = paginate(customers, query.get("page"), query.get("limit"));

    return success<T>({
      message: "Customers retrieved successfully",
      meta: paged.meta,
      data: {
        customers: paged.results,
      } as T,
    });
  }

  if (method === "GET" && path === "/customers/search") {
    const phone = normalizePhone(query.get("phone") || "");

    const customer = db.customers.find(
      (item) => normalizePhone(item.phone) === phone && !item.isArchived
    );

    if (!customer) {
      fail("Customer not found with this phone number.");
    }

    return success<T>({
      message: "Customer found successfully",
      data: {
        customer,
      } as T,
    });
  }

  if (method === "POST" && path === "/customers") {
    const payload = body as CreateCustomerPayload;
    const phone = normalizePhone(payload.phone || "");

    if (!payload.fullName || !phone) {
      fail("Full name and phone number are required.");
    }

    const duplicate = db.customers.find(
      (customer) => normalizePhone(customer.phone) === phone
    );

    if (duplicate) {
      fail("A customer with this phone number already exists.");
    }

    const nowIso = new Date().toISOString();

    const customer: Customer = {
      id: makeId("cus"),
      fullName: payload.fullName.trim(),
      phone,
      email: payload.email || null,
      address: payload.address || null,
      notes: payload.notes || null,
      totalOrders: 0,
      totalSpent: 0,
      totalWeightKg: 0,
      lastVisitAt: null,
      isArchived: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.customers.unshift(customer);
    writeDB(db);

    return success<T>({
      message: "Customer created successfully",
      data: {
        customer,
      } as T,
    });
  }

  const customerMatch = path.match(/^\/customers\/([^/]+)$/);

  if (customerMatch) {
    const customerId = customerMatch[1];
    const customerIndex = db.customers.findIndex((item) => item.id === customerId);

    if (customerIndex === -1) {
      fail("Customer not found.");
    }

    if (method === "GET") {
      return success<T>({
        message: "Customer retrieved successfully",
        data: {
          customer: db.customers[customerIndex],
        } as T,
      });
    }

    if (method === "PATCH") {
      const payload = body as UpdateCustomerPayload;

      if (payload.phone) {
        const phone = normalizePhone(payload.phone);
        const duplicate = db.customers.find(
          (customer) =>
            customer.id !== customerId && normalizePhone(customer.phone) === phone
        );

        if (duplicate) {
          fail("Another customer already uses this phone number.");
        }
      }

      db.customers[customerIndex] = {
        ...db.customers[customerIndex],
        ...payload,
        phone: payload.phone ? normalizePhone(payload.phone) : db.customers[customerIndex].phone,
        updatedAt: new Date().toISOString(),
      };

      writeDB(db);

      return success<T>({
        message: "Customer updated successfully",
        data: {
          customer: db.customers[customerIndex],
        } as T,
      });
    }
  }

  fail(`Mock customer route not found: ${method} ${path}`);
}

async function handlePricing<T>(path: string, method: string, query: URLSearchParams, body: unknown) {
  const db = readDB();

  if (method === "GET" && path === "/pricing") {
    let priceRules = [...db.priceRules];

    const active = query.get("active");
    const serviceType = query.get("serviceType") as ServiceType | null;

    if (active === "true") {
      priceRules = priceRules.filter((rule) => rule.isActive);
    }

    if (active === "false") {
      priceRules = priceRules.filter((rule) => !rule.isActive);
    }

    if (serviceType) {
      priceRules = priceRules.filter((rule) => rule.serviceType === serviceType);
    }

    priceRules = priceRules.sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return success<T>({
      message: "Price rules retrieved successfully",
      meta: {
        results: priceRules.length,
      },
      data: {
        priceRules,
      } as T,
    });
  }

  if (method === "POST" && path === "/pricing/calculate") {
    const payload = body as CalculatePricePayload;
    const priceRule = findActivePriceRule(db, payload.serviceType);

    if (!priceRule) {
      fail(`No active price rule found for ${payload.serviceType}.`);
    }

    const calculation = calculateLaundryPrice({
      priceRule,
      weightKg: payload.weightKg,
      quantity: payload.quantity,
      discount: payload.discount,
    });

    return success<T>({
      message: "Price calculated successfully",
      data: {
        calculation,
      } as T,
    });
  }

  if (method === "POST" && path === "/pricing") {
    const payload = body as CreatePriceRulePayload;

    if (!payload.name || !payload.serviceType || !payload.pricingMode) {
      fail("Name, service type and pricing mode are required.");
    }

    if (payload.isActive !== false) {
      const existingActive = db.priceRules.find(
        (rule) => rule.serviceType === payload.serviceType && rule.isActive
      );

      if (existingActive) {
        fail(
          `An active price rule already exists for ${payload.serviceType}. Deactivate it before creating another one.`
        );
      }
    }

    const nowIso = new Date().toISOString();

    const priceRule: PriceRule = {
      id: makeId("prc"),
      name: payload.name,
      serviceType: payload.serviceType,
      pricingMode: payload.pricingMode,
      pricePerKg: payload.pricePerKg ?? null,
      fixedPrice: payload.fixedPrice ?? null,
      pricePerItem: payload.pricePerItem ?? null,
      minimumCharge: payload.minimumCharge ?? 0,
      description: payload.description ?? null,
      isActive: payload.isActive ?? true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.priceRules.unshift(priceRule);
    writeDB(db);

    return success<T>({
      message: "Price rule created successfully",
      data: {
        priceRule,
      } as T,
    });
  }

  const deactivateMatch = path.match(/^\/pricing\/([^/]+)\/deactivate$/);

  if (method === "PATCH" && deactivateMatch) {
    const priceRuleId = deactivateMatch[1];
    const index = db.priceRules.findIndex((rule) => rule.id === priceRuleId);

    if (index === -1) {
      fail("Price rule not found.");
    }

    db.priceRules[index] = {
      ...db.priceRules[index],
      isActive: false,
      updatedAt: new Date().toISOString(),
    };

    writeDB(db);

    return success<T>({
      message: "Price rule deactivated successfully",
      data: {
        priceRule: db.priceRules[index],
      } as T,
    });
  }

  fail(`Mock pricing route not found: ${method} ${path}`);
}

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
  checked_in: ["washing", "cancelled"],
  washing: ["drying", "folding", "ready_for_collection", "cancelled"],
  drying: ["folding", "ready_for_collection", "cancelled"],
  folding: ["ready_for_collection", "cancelled"],
  ready_for_collection: ["collected", "cancelled"],
  collected: [],
  cancelled: [],
};

const statusTimestampMap: Partial<Record<OrderStatus, keyof LaundryOrder>> = {
  washing: "washingStartedAt",
  drying: "dryingStartedAt",
  folding: "foldingStartedAt",
  ready_for_collection: "readyAt",
  collected: "collectedAt",
  cancelled: "cancelledAt",
};

async function handleOrders<T>(path: string, method: string, query: URLSearchParams, body: unknown) {
  const db = readDB();

  if (method === "GET" && path === "/orders") {
    let orders = [...db.orders];

    const status = query.get("status") as OrderStatus | null;
    const paymentStatus = query.get("paymentStatus") as PaymentStatus | null;
    const serviceType = query.get("serviceType") as ServiceType | null;
    const customerId = query.get("customerId");
    const search = query.get("search")?.toLowerCase() || "";

    if (status) {
      orders = orders.filter((order) => order.status === status);
    }

    if (paymentStatus) {
      orders = orders.filter((order) => order.paymentStatus === paymentStatus);
    }

    if (serviceType) {
      orders = orders.filter((order) => order.serviceType === serviceType);
    }

    if (customerId) {
      orders = orders.filter((order) => {
        const orderCustomerId =
          typeof order.customer === "string" ? order.customer : order.customer.id;

        return orderCustomerId === customerId;
      });
    }

    if (search) {
      orders = orders.filter((order) =>
        order.orderNumber.toLowerCase().includes(search)
      );
    }

    orders = orders.sort(
      (a, b) =>
        new Date(b.checkedInAt).getTime() - new Date(a.checkedInAt).getTime()
    );

    const paged = paginate(orders, query.get("page"), query.get("limit"));

    return success<T>({
      message: "Laundry orders retrieved successfully",
      meta: paged.meta,
      data: {
        orders: paged.results,
      } as T,
    });
  }

  if (method === "POST" && path === "/orders") {
    const payload = body as CreateOrderPayload;

    const customer = db.customers.find((item) => item.id === payload.customerId);

    if (!customer) {
      fail("Customer not found.");
    }

    const priceRule = findActivePriceRule(db, payload.serviceType);

    if (!priceRule) {
      fail(`No active price rule found for ${payload.serviceType}.`);
    }

    const calculation = calculateLaundryPrice({
      priceRule,
      weightKg: payload.weightKg,
      quantity: payload.quantity,
      discount: payload.discount,
    });

    const amountPaid = roundMoney(Number(payload.amountPaid || 0));

    if (amountPaid > calculation.totalPrice) {
      fail("Amount paid cannot be greater than total price.");
    }

    const nowIso = new Date().toISOString();
    const balanceDue = roundMoney(calculation.totalPrice - amountPaid);
    const paymentStatus = getPaymentStatus(calculation.totalPrice, amountPaid);

    const order: LaundryOrder = {
      id: makeId("ord"),
      orderNumber: generateOrderNumber(db),
      customer: getCustomerSummary(db, customer.id),
      serviceType: payload.serviceType,
      weightKg: payload.weightKg || null,
      quantity: payload.quantity || 1,
      itemsDescription: payload.itemsDescription || null,
      specialInstructions: payload.specialInstructions || null,
      status: "checked_in",
      statusHistory: [
        {
          status: "checked_in",
          changedBy: "usr_admin_001",
          changedAt: nowIso,
          note: "Laundry checked in.",
        },
      ],
      priceSnapshot: {
        priceRuleId: priceRule.id,
        serviceName: priceRule.name,
        pricingMode: priceRule.pricingMode,
        calculationBasis: calculation.calculationBasis,
        minimumCharge: calculation.minimumCharge,
        minimumChargeApplied: calculation.minimumChargeApplied,
      },
      subtotal: calculation.subtotal,
      discount: calculation.discount,
      totalPrice: calculation.totalPrice,
      paymentTiming: payload.paymentTiming || "pay_later",
      paymentMethod: payload.paymentMethod || null,
      paymentStatus,
      amountPaid,
      balanceDue,
      checkedInAt: nowIso,
      washingStartedAt: null,
      dryingStartedAt: null,
      foldingStartedAt: null,
      readyAt: null,
      collectedAt: null,
      cancelledAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.orders.unshift(order);
    recalculateCustomerStats(db);
    writeDB(db);

    return success<T>({
      message: "Laundry order created successfully",
      data: {
        order,
      } as T,
    });
  }

  const statusMatch = path.match(/^\/orders\/([^/]+)\/status$/);

  if (method === "PATCH" && statusMatch) {
    const orderId = statusMatch[1];
    const payload = body as UpdateOrderStatusPayload;
    const index = db.orders.findIndex((order) => order.id === orderId);

    if (index === -1) {
      fail("Laundry order not found.");
    }

    const order = db.orders[index];
    const nextStatus = payload.status;
    const allowedNextStatuses = allowedStatusTransitions[order.status] || [];

    if (order.status === nextStatus) {
      fail(`Order is already marked as ${nextStatus}.`);
    }

    if (!allowedNextStatuses.includes(nextStatus)) {
      fail(`Cannot move order from ${order.status} to ${nextStatus}.`);
    }

    const nowIso = new Date().toISOString();

    const updatedOrder: LaundryOrder = {
      ...order,
      status: nextStatus,
      updatedAt: nowIso,
      statusHistory: [
        ...(order.statusHistory || []),
        {
          status: nextStatus,
          changedBy: "usr_admin_001",
          changedAt: nowIso,
          note: payload.note || `Order marked as ${nextStatus}.`,
        },
      ],
    };

    const timestampField = statusTimestampMap[nextStatus];

    if (timestampField && !updatedOrder[timestampField]) {
      (updatedOrder[timestampField] as string | null) = nowIso;
    }

    if (nextStatus === "collected") {
      updatedOrder.paymentStatus = "paid";
      updatedOrder.paymentTiming = "pay_now";
      updatedOrder.paymentMethod = payload.paymentMethod || order.paymentMethod || "cash";
      updatedOrder.amountPaid = updatedOrder.totalPrice;
      updatedOrder.balanceDue = 0;
    }

    db.orders[index] = updatedOrder;
    recalculateCustomerStats(db);
    writeDB(db);

    return success<T>({
      message:
        nextStatus === "collected"
          ? "Order marked as collected and paid"
          : `Order status updated to ${nextStatus}`,
      data: {
        order: updatedOrder,
      } as T,
    });
  }

  const paymentMatch = path.match(/^\/orders\/([^/]+)\/payment$/);

  if (method === "PATCH" && paymentMatch) {
    const orderId = paymentMatch[1];
    const payload = body as UpdateOrderPaymentPayload;
    const index = db.orders.findIndex((order) => order.id === orderId);

    if (index === -1) {
      fail("Laundry order not found.");
    }

    const order = db.orders[index];
    const amountPaid = roundMoney(Number(payload.amountPaid || 0));

    if (amountPaid > order.totalPrice) {
      fail("Amount paid cannot be greater than total price.");
    }

    const updatedOrder: LaundryOrder = {
      ...order,
      paymentTiming: payload.paymentTiming || order.paymentTiming,
      paymentMethod: payload.paymentMethod ?? order.paymentMethod,
      amountPaid,
      balanceDue: roundMoney(order.totalPrice - amountPaid),
      paymentStatus: getPaymentStatus(order.totalPrice, amountPaid),
      updatedAt: new Date().toISOString(),
    };

    db.orders[index] = updatedOrder;
    recalculateCustomerStats(db);
    writeDB(db);

    return success<T>({
      message: "Payment updated successfully",
      data: {
        order: updatedOrder,
      } as T,
    });
  }

  const orderMatch = path.match(/^\/orders\/([^/]+)$/);

  if (orderMatch) {
    const orderId = orderMatch[1];
    const order = db.orders.find((item) => item.id === orderId);

    if (!order) {
      fail("Laundry order not found.");
    }

    if (method === "GET") {
      return success<T>({
        message: "Laundry order retrieved successfully",
        data: {
          order,
        } as T,
      });
    }

    if (method === "PATCH") {
      const payload = body as Partial<LaundryOrder>;
      const index = db.orders.findIndex((item) => item.id === orderId);

      db.orders[index] = {
        ...db.orders[index],
        itemsDescription:
          payload.itemsDescription ?? db.orders[index].itemsDescription,
        specialInstructions:
          payload.specialInstructions ?? db.orders[index].specialInstructions,
        updatedAt: new Date().toISOString(),
      };

      writeDB(db);

      return success<T>({
        message: "Laundry order details updated successfully",
        data: {
          order: db.orders[index],
        } as T,
      });
    }
  }

  fail(`Mock order route not found: ${method} ${path}`);
}

export async function mockApiRequest<T>(
  endpoint: string,
  options: MockApiOptions = {}
): Promise<MockApiResponse<T>> {
  const method = options.method || "GET";
  const { path, query } = parseEndpoint(endpoint, options.params);

  if (path.startsWith("/auth")) {
    return handleAuth<T>(path, method, options.body);
  }

  if (path.startsWith("/customers")) {
    return handleCustomers<T>(path, method, query, options.body);
  }

  if (path.startsWith("/pricing")) {
    return handlePricing<T>(path, method, query, options.body);
  }

  if (path.startsWith("/orders")) {
    return handleOrders<T>(path, method, query, options.body);
  }

  fail(`Mock route not found: ${method} ${path}`);
}
