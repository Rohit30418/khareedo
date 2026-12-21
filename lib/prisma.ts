import { randomUUID } from "node:crypto";

// Stateful in-memory Prisma-compatible data layer when PostgreSQL is not provisioned.
export interface MockUserAddress {
  id: string;
  userId: string;
  address: string;
  city: string;
  state: string | null;
  country: string;
  postalCode: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string | null;
  gender: string | null;
  role: "CUSTOMER" | "ADMIN";
  termsAcceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  addresses: MockUserAddress[];
}

export interface MockSessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expirationTime: Date;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    role: "CUSTOMER" | "ADMIN";
  };
}

export interface MockCartItemRecord {
  id: string;
  userId: string;
  productId: number;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockWishlistItemRecord {
  id: string;
  userId: string;
  productId: number;
  createdAt: Date;
}

export interface MockOrderItemRecord {
  id: string;
  orderId: string;
  productId: number;
  productName: string;
  productThumbnail: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface MockOrderRecord {
  id: string;
  userId: string;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  paymentMethod: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingCountry: string;
  items: MockOrderItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

interface MockDelegate<T> {
  findMany: (args?: Record<string, unknown>) => Promise<T[]>;
  findFirst: (args?: Record<string, unknown>) => Promise<T | null>;
  findUnique: (args?: Record<string, unknown>) => Promise<T | null>;
  create: (args?: { data?: Record<string, unknown>; select?: Record<string, unknown>; include?: Record<string, unknown> }) => Promise<T>;
  update: (args?: { where?: Record<string, unknown>; data?: Record<string, unknown>; include?: Record<string, unknown> }) => Promise<T>;
  updateMany: (args?: Record<string, unknown>) => Promise<{ count: number }>;
  upsert: (args?: { where?: Record<string, unknown>; create?: Record<string, unknown>; update?: Record<string, unknown> }) => Promise<T>;
  delete: (args?: Record<string, unknown>) => Promise<T | Record<string, never>>;
  deleteMany: (args?: Record<string, unknown>) => Promise<{ count: number }>;
  count: (args?: Record<string, unknown>) => Promise<number>;
}

export interface PrismaClientLike {
  user: MockDelegate<MockUserRecord>;
  address: MockDelegate<MockUserAddress>;
  session: MockDelegate<MockSessionRecord>;
  cartItem: MockDelegate<MockCartItemRecord>;
  wishlistItem: MockDelegate<MockWishlistItemRecord>;
  order: MockDelegate<MockOrderRecord>;
  orderItem: MockDelegate<MockOrderItemRecord>;
  $queryRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;
  $executeRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<number>;
  $transaction: <R>(fn: (tx: PrismaClientLike) => Promise<R>) => Promise<R>;
}

interface InMemoryStore {
  users: Map<string, MockUserRecord>;
  addresses: Map<string, MockUserAddress>;
  sessions: Map<string, MockSessionRecord>;
  cartItems: Map<string, MockCartItemRecord>;
  wishlistItems: Map<string, MockWishlistItemRecord>;
  orders: Map<string, MockOrderRecord>;
  orderItems: Map<string, MockOrderItemRecord>;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientLike | undefined;
  __khareedoStore: InMemoryStore | undefined;
};

function getStore(): InMemoryStore {
  if (!globalForPrisma.__khareedoStore) {
    globalForPrisma.__khareedoStore = {
      users: new Map(),
      addresses: new Map(),
      sessions: new Map(),
      cartItems: new Map(),
      wishlistItems: new Map(),
      orders: new Map(),
      orderItems: new Map(),
    };
  }
  if (!globalForPrisma.__khareedoStore.orders) {
    globalForPrisma.__khareedoStore.orders = new Map();
  }
  if (!globalForPrisma.__khareedoStore.orderItems) {
    globalForPrisma.__khareedoStore.orderItems = new Map();
  }
  return globalForPrisma.__khareedoStore;
}

function applySelect<T extends object>(record: T, select?: Record<string, unknown>): T {
  if (!select) return record;
  const result: Record<string, unknown> = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (enabled && key in record) {
      result[key] = (record as Record<string, unknown>)[key];
    }
  }
  return result as T;
}

function uniqueViolationError(): Error & { code: string } {
  return Object.assign(new Error("Unique constraint failed"), { code: "P2002" });
}

function sortByCreatedDesc<T extends { createdAt: Date; id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const timeDiff = b.createdAt.getTime() - a.createdAt.getTime();
    return timeDiff !== 0 ? timeDiff : b.id.localeCompare(a.id);
  });
}

function createStatefulMockPrismaClient(): PrismaClientLike {
  const store = getStore();

  const userDelegate: MockDelegate<MockUserRecord> = {
    findMany: async () => Array.from(store.users.values()),
    findFirst: async (args) => userDelegate.findUnique(args),
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { id?: string; email?: string };
      let found: MockUserRecord | undefined;
      if (typeof where.id === "string" && where.id) {
        found = store.users.get(where.id);
      } else if (typeof where.email === "string" && where.email) {
        const target = where.email.toLowerCase();
        found = Array.from(store.users.values()).find((u) => u.email.toLowerCase() === target);
      }
      if (!found) return null;
      const userAddresses = Array.from(store.addresses.values()).filter((a) => a.userId === found.id);
      const hydrated: MockUserRecord = { ...found, addresses: userAddresses };
      return applySelect(hydrated, args?.select as Record<string, unknown> | undefined);
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const email = String(data.email ?? "").trim().toLowerCase();
      const duplicate = Array.from(store.users.values()).some((u) => u.email.toLowerCase() === email);
      if (duplicate) throw uniqueViolationError();

      const now = new Date();
      const id = randomUUID();
      const createdAddresses: MockUserAddress[] = [];

      const addressesInput = data.addresses as { create?: Record<string, unknown> | Record<string, unknown>[] } | undefined;
      if (addressesInput?.create) {
        const list = Array.isArray(addressesInput.create) ? addressesInput.create : [addressesInput.create];
        for (const addr of list) {
          const addrRecord: MockUserAddress = {
            id: randomUUID(),
            userId: id,
            address: String(addr.address ?? ""),
            city: String(addr.city ?? ""),
            state: addr.state ? String(addr.state) : null,
            country: String(addr.country ?? ""),
            postalCode: addr.postalCode ? String(addr.postalCode) : null,
            isDefault: Boolean(addr.isDefault),
            createdAt: now,
            updatedAt: now,
          };
          store.addresses.set(addrRecord.id, addrRecord);
          createdAddresses.push(addrRecord);
        }
      }

      const record: MockUserRecord = {
        id,
        name: String(data.name ?? ""),
        email,
        passwordHash: String(data.passwordHash ?? ""),
        phone: data.phone ? String(data.phone) : null,
        gender: data.gender ? String(data.gender) : null,
        role: data.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
        termsAcceptedAt: data.termsAcceptedAt instanceof Date ? data.termsAcceptedAt : null,
        createdAt: now,
        updatedAt: now,
        addresses: createdAddresses,
      };
      store.users.set(id, record);
      return applySelect(record, args?.select);
    },
    update: async (args) => (args?.data ?? {}) as unknown as MockUserRecord,
    updateMany: async () => ({ count: 0 }),
    upsert: async (args) => (args?.create ?? {}) as unknown as MockUserRecord,
    delete: async () => ({}),
    deleteMany: async () => ({ count: 0 }),
    count: async () => store.users.size,
  };

  const addressDelegate: MockDelegate<MockUserAddress> = {
    findMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      const rows = Array.from(store.addresses.values());
      return where.userId ? rows.filter((a) => a.userId === where.userId) : rows;
    },
    findFirst: async () => null,
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      return where.id ? store.addresses.get(where.id) ?? null : null;
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const now = new Date();
      const record: MockUserAddress = {
        id: randomUUID(),
        userId: String(data.userId ?? ""),
        address: String(data.address ?? ""),
        city: String(data.city ?? ""),
        state: data.state ? String(data.state) : null,
        country: String(data.country ?? ""),
        postalCode: data.postalCode ? String(data.postalCode) : null,
        isDefault: Boolean(data.isDefault),
        createdAt: now,
        updatedAt: now,
      };
      store.addresses.set(record.id, record);
      return record;
    },
    update: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      const data = (args?.data ?? {}) as Record<string, unknown>;
      if (!where.id) throw new Error("Address ID required");
      const existing = store.addresses.get(where.id);
      if (!existing) throw new Error("Address not found");
      if (typeof data.isDefault === "boolean") existing.isDefault = data.isDefault;
      if (typeof data.address === "string") existing.address = data.address;
      if (typeof data.city === "string") existing.city = data.city;
      if (data.state !== undefined) existing.state = data.state ? String(data.state) : null;
      if (typeof data.country === "string") existing.country = data.country;
      if (data.postalCode !== undefined) existing.postalCode = data.postalCode ? String(data.postalCode) : null;
      existing.updatedAt = new Date();
      return existing;
    },
    updateMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      const data = (args?.data ?? {}) as { isDefault?: boolean };
      let count = 0;
      for (const addr of store.addresses.values()) {
        if (where.userId === undefined || addr.userId === where.userId) {
          if (typeof data.isDefault === "boolean") addr.isDefault = data.isDefault;
          addr.updatedAt = new Date();
          count += 1;
        }
      }
      return { count };
    },
    upsert: async (args) => (args?.create ?? {}) as unknown as MockUserAddress,
    delete: async () => ({}),
    deleteMany: async () => ({ count: 0 }),
    count: async () => store.addresses.size,
  };

  const sessionDelegate: MockDelegate<MockSessionRecord> = {
    findMany: async () => Array.from(store.sessions.values()),
    findFirst: async (args) => sessionDelegate.findUnique(args),
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { id?: string; tokenHash?: string };
      let found: MockSessionRecord | undefined;
      if (typeof where.id === "string" && where.id) {
        found = store.sessions.get(where.id);
      } else if (typeof where.tokenHash === "string" && where.tokenHash) {
        found = Array.from(store.sessions.values()).find((s) => s.tokenHash === where.tokenHash);
      }
      if (!found) return null;
      const user = store.users.get(found.userId);
      if (!user) return null;
      const hydrated: MockSessionRecord = {
        ...found,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
      return applySelect(hydrated, args?.select as Record<string, unknown> | undefined);
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const userId = String(data.userId ?? "");
      const user = store.users.get(userId);
      const record: MockSessionRecord = {
        id: randomUUID(),
        userId,
        tokenHash: String(data.tokenHash ?? ""),
        expirationTime: data.expirationTime instanceof Date ? data.expirationTime : new Date(Date.now() + 7 * 86400_000),
        createdAt: new Date(),
        user: user
          ? { id: user.id, name: user.name, email: user.email, role: user.role }
          : { id: userId, name: "", email: "", role: "CUSTOMER" },
      };
      store.sessions.set(record.id, record);
      return record;
    },
    update: async (args) => (args?.data ?? {}) as unknown as MockSessionRecord,
    updateMany: async () => ({ count: 0 }),
    upsert: async (args) => (args?.create ?? {}) as unknown as MockSessionRecord,
    delete: async (args) => {
      const where = (args?.where ?? {}) as { id?: string; tokenHash?: string };
      if (where.id && store.sessions.has(where.id)) {
        const existing = store.sessions.get(where.id)!;
        store.sessions.delete(where.id);
        return existing;
      }
      if (where.tokenHash) {
        for (const [id, sess] of store.sessions.entries()) {
          if (sess.tokenHash === where.tokenHash) {
            store.sessions.delete(id);
            return sess;
          }
        }
      }
      return {};
    },
    deleteMany: async (args) => {
      const where = (args?.where ?? {}) as { tokenHash?: string; userId?: string };
      let count = 0;
      for (const [id, sess] of store.sessions.entries()) {
        const matchesToken = where.tokenHash !== undefined && sess.tokenHash === where.tokenHash;
        const matchesUser = where.userId !== undefined && sess.userId === where.userId;
        if (matchesToken || matchesUser || (!where.tokenHash && !where.userId)) {
          store.sessions.delete(id);
          count += 1;
        }
      }
      return { count };
    },
    count: async () => store.sessions.size,
  };

  const cartItemDelegate: MockDelegate<MockCartItemRecord> = {
    findMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      let rows = Array.from(store.cartItems.values());
      if (where.userId) rows = rows.filter((item) => item.userId === where.userId);
      rows = sortByCreatedDesc(rows);
      const skip = typeof args?.skip === "number" ? args.skip : 0;
      const take = typeof args?.take === "number" ? args.take : rows.length;
      return rows.slice(skip, skip + take).map((row) =>
        applySelect(row, args?.select as Record<string, unknown> | undefined)
      );
    },
    findFirst: async (args) => {
      const list = await cartItemDelegate.findMany(args);
      return list[0] ?? null;
    },
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { userId_productId?: { userId: string; productId: number }; id?: string };
      if (where.userId_productId) {
        const key = `${where.userId_productId.userId}:${where.userId_productId.productId}`;
        return store.cartItems.get(key) ?? null;
      }
      if (where.id) {
        return Array.from(store.cartItems.values()).find((c) => c.id === where.id) ?? null;
      }
      return null;
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const userId = String(data.userId ?? "");
      const productId = Number(data.productId ?? 0);
      const key = `${userId}:${productId}`;
      if (store.cartItems.has(key)) throw uniqueViolationError();
      const now = new Date();
      const record: MockCartItemRecord = {
        id: randomUUID(),
        userId,
        productId,
        quantity: Number(data.quantity ?? 1),
        createdAt: now,
        updatedAt: now,
      };
      store.cartItems.set(key, record);
      return record;
    },
    update: async (args) => (args?.data ?? {}) as unknown as MockCartItemRecord,
    updateMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string; productId?: number };
      const data = (args?.data ?? {}) as { quantity?: number };
      let count = 0;
      for (const item of store.cartItems.values()) {
        if (
          (where.userId === undefined || item.userId === where.userId) &&
          (where.productId === undefined || item.productId === where.productId)
        ) {
          if (typeof data.quantity === "number") item.quantity = data.quantity;
          item.updatedAt = new Date();
          count += 1;
        }
      }
      return { count };
    },
    upsert: async (args) => {
      const where = (args?.where ?? {}) as { userId_productId?: { userId: string; productId: number } };
      const createData = (args?.create ?? {}) as Record<string, unknown>;
      const updateData = (args?.update ?? {}) as { quantity?: number | { increment?: number } };
      const userId = String(where.userId_productId?.userId ?? createData.userId ?? "");
      const productId = Number(where.userId_productId?.productId ?? createData.productId ?? 0);
      const key = `${userId}:${productId}`;
      const existing = store.cartItems.get(key);
      if (existing) {
        if (typeof updateData.quantity === "number") {
          existing.quantity = updateData.quantity;
        } else if (updateData.quantity && typeof updateData.quantity.increment === "number") {
          existing.quantity += updateData.quantity.increment;
        }
        existing.updatedAt = new Date();
        return existing;
      }
      return cartItemDelegate.create({ data: { userId, productId, quantity: Number(createData.quantity ?? 1) } });
    },
    delete: async () => ({}),
    deleteMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string; productId?: number };
      let count = 0;
      for (const [key, item] of store.cartItems.entries()) {
        if (
          (where.userId === undefined || item.userId === where.userId) &&
          (where.productId === undefined || item.productId === where.productId)
        ) {
          store.cartItems.delete(key);
          count += 1;
        }
      }
      return { count };
    },
    count: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      if (!where.userId) return store.cartItems.size;
      return Array.from(store.cartItems.values()).filter((i) => i.userId === where.userId).length;
    },
  };

  const wishlistItemDelegate: MockDelegate<MockWishlistItemRecord> = {
    findMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      let rows = Array.from(store.wishlistItems.values());
      if (where.userId) rows = rows.filter((item) => item.userId === where.userId);
      rows = sortByCreatedDesc(rows);
      const skip = typeof args?.skip === "number" ? args.skip : 0;
      const take = typeof args?.take === "number" ? args.take : rows.length;
      return rows.slice(skip, skip + take).map((row) =>
        applySelect(row, args?.select as Record<string, unknown> | undefined)
      );
    },
    findFirst: async (args) => {
      const list = await wishlistItemDelegate.findMany(args);
      return list[0] ?? null;
    },
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { userId_productId?: { userId: string; productId: number }; id?: string };
      if (where.userId_productId) {
        const key = `${where.userId_productId.userId}:${where.userId_productId.productId}`;
        return store.wishlistItems.get(key) ?? null;
      }
      if (where.id) {
        return Array.from(store.wishlistItems.values()).find((w) => w.id === where.id) ?? null;
      }
      return null;
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const userId = String(data.userId ?? "");
      const productId = Number(data.productId ?? 0);
      const key = `${userId}:${productId}`;
      if (store.wishlistItems.has(key)) throw uniqueViolationError();
      const record: MockWishlistItemRecord = {
        id: randomUUID(),
        userId,
        productId,
        createdAt: new Date(),
      };
      store.wishlistItems.set(key, record);
      return applySelect(record, args?.select);
    },
    update: async (args) => (args?.data ?? {}) as unknown as MockWishlistItemRecord,
    updateMany: async () => ({ count: 0 }),
    upsert: async (args) => {
      const where = (args?.where ?? {}) as { userId_productId?: { userId: string; productId: number } };
      const createData = (args?.create ?? {}) as Record<string, unknown>;
      const userId = String(where.userId_productId?.userId ?? createData.userId ?? "");
      const productId = Number(where.userId_productId?.productId ?? createData.productId ?? 0);
      const key = `${userId}:${productId}`;
      const existing = store.wishlistItems.get(key);
      if (existing) return existing;
      return wishlistItemDelegate.create({ data: { userId, productId } });
    },
    delete: async (args) => {
      const where = (args?.where ?? {}) as { userId_productId?: { userId: string; productId: number }; id?: string };
      if (where.userId_productId) {
        const key = `${where.userId_productId.userId}:${where.userId_productId.productId}`;
        const existing = store.wishlistItems.get(key);
        if (existing) {
          store.wishlistItems.delete(key);
          return existing;
        }
      }
      if (where.id) {
        for (const [key, item] of store.wishlistItems.entries()) {
          if (item.id === where.id) {
            store.wishlistItems.delete(key);
            return item;
          }
        }
      }
      return {};
    },
    deleteMany: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string; productId?: number };
      let count = 0;
      for (const [key, item] of store.wishlistItems.entries()) {
        if (
          (where.userId === undefined || item.userId === where.userId) &&
          (where.productId === undefined || item.productId === where.productId)
        ) {
          store.wishlistItems.delete(key);
          count += 1;
        }
      }
      return { count };
    },
    count: async (args) => {
      const where = (args?.where ?? {}) as { userId?: string };
      if (!where.userId) return store.wishlistItems.size;
      return Array.from(store.wishlistItems.values()).filter((i) => i.userId === where.userId).length;
    },
  };

  const hydrateOrder = (record: MockOrderRecord): MockOrderRecord => {
    const items = Array.from(store.orderItems.values())
      .filter((item) => item.orderId === record.id)
      .sort((a, b) => a.id.localeCompare(b.id));
    return { ...record, items };
  };

  const matchesOrderWhere = (
    order: MockOrderRecord,
    where: Record<string, unknown> | undefined
  ): boolean => {
    if (!where) return true;
    if (typeof where.id === "string" && order.id !== where.id) return false;
    if (typeof where.userId === "string" && order.userId !== where.userId) return false;
    if (typeof where.status === "string" && order.status !== where.status) return false;
    if (
      where.status &&
      typeof where.status === "object" &&
      "in" in where.status &&
      Array.isArray((where.status as { in?: unknown[] }).in)
    ) {
      if (!(where.status as { in: string[] }).in.includes(order.status)) return false;
    }
    return true;
  };

  const orderDelegate: MockDelegate<MockOrderRecord> = {
    findMany: async (args) => {
      const where = args?.where as Record<string, unknown> | undefined;
      let rows = Array.from(store.orders.values()).filter((o) => matchesOrderWhere(o, where));
      rows = sortByCreatedDesc(rows);
      const skip = typeof args?.skip === "number" ? args.skip : 0;
      const take = typeof args?.take === "number" ? args.take : rows.length;
      return rows.slice(skip, skip + take).map((row) => {
        const hydrated = hydrateOrder(row);
        return applySelect(hydrated, args?.select as Record<string, unknown> | undefined);
      });
    },
    findFirst: async (args) => {
      const list = await orderDelegate.findMany({ ...args, take: 1 });
      return list[0] ?? null;
    },
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      if (!where.id) return null;
      const found = store.orders.get(where.id);
      if (!found) return null;
      const hydrated = hydrateOrder(found);
      return applySelect(hydrated, args?.select as Record<string, unknown> | undefined);
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const now = new Date();
      const id = randomUUID();
      const createdItems: MockOrderItemRecord[] = [];

      const itemsInput = data.items as { create?: Record<string, unknown> | Record<string, unknown>[] } | undefined;
      if (itemsInput?.create) {
        const list = Array.isArray(itemsInput.create) ? itemsInput.create : [itemsInput.create];
        for (const rawItem of list) {
          const itemRecord: MockOrderItemRecord = {
            id: randomUUID(),
            orderId: id,
            productId: Number(rawItem.productId ?? 0),
            productName: String(rawItem.productName ?? "Product"),
            productThumbnail: rawItem.productThumbnail ? String(rawItem.productThumbnail) : null,
            quantity: Number(rawItem.quantity ?? 1),
            unitPrice: Number(rawItem.unitPrice ?? 0),
            subtotal: Number(rawItem.subtotal ?? 0),
          };
          store.orderItems.set(itemRecord.id, itemRecord);
          createdItems.push(itemRecord);
        }
      }

      const validStatuses = new Set(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]);
      const validPaymentStatuses = new Set(["PENDING", "PAID", "FAILED", "REFUNDED"]);
      const rawStatus = String(data.status ?? "PENDING");
      const rawPaymentStatus = String(data.paymentStatus ?? "PENDING");

      const record: MockOrderRecord = {
        id,
        userId: String(data.userId ?? ""),
        totalPrice: Number(data.totalPrice ?? 0),
        status: (validStatuses.has(rawStatus) ? rawStatus : "PENDING") as MockOrderRecord["status"],
        paymentStatus: (validPaymentStatuses.has(rawPaymentStatus) ? rawPaymentStatus : "PENDING") as MockOrderRecord["paymentStatus"],
        paymentMethod: String(data.paymentMethod ?? "COD"),
        shippingName: String(data.shippingName ?? ""),
        shippingPhone: String(data.shippingPhone ?? ""),
        shippingAddress: String(data.shippingAddress ?? ""),
        shippingCity: String(data.shippingCity ?? ""),
        shippingState: String(data.shippingState ?? ""),
        shippingPincode: String(data.shippingPincode ?? ""),
        shippingCountry: String(data.shippingCountry ?? ""),
        items: createdItems,
        createdAt: now,
        updatedAt: now,
      };
      store.orders.set(id, record);
      return applySelect(hydrateOrder(record), args?.select);
    },
    update: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      const data = (args?.data ?? {}) as Record<string, unknown>;
      if (!where.id) throw new Error("Order ID required");
      const existing = store.orders.get(where.id);
      if (!existing) throw new Error("Order not found");

      if (typeof data.status === "string") {
        existing.status = data.status as MockOrderRecord["status"];
      }
      if (typeof data.paymentStatus === "string") {
        existing.paymentStatus = data.paymentStatus as MockOrderRecord["paymentStatus"];
      }
      existing.updatedAt = new Date();
      return hydrateOrder(existing);
    },
    updateMany: async (args) => {
      const where = args?.where as Record<string, unknown> | undefined;
      const data = (args?.data ?? {}) as Record<string, unknown>;
      let count = 0;
      for (const order of store.orders.values()) {
        if (matchesOrderWhere(order, where)) {
          if (typeof data.status === "string") {
            order.status = data.status as MockOrderRecord["status"];
          }
          if (typeof data.paymentStatus === "string") {
            order.paymentStatus = data.paymentStatus as MockOrderRecord["paymentStatus"];
          }
          order.updatedAt = new Date();
          count += 1;
        }
      }
      return { count };
    },
    upsert: async (args) => orderDelegate.create({ data: args?.create }),
    delete: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      if (!where.id) return {};
      const existing = store.orders.get(where.id);
      if (!existing) return {};
      store.orders.delete(where.id);
      for (const [itemId, item] of store.orderItems.entries()) {
        if (item.orderId === where.id) store.orderItems.delete(itemId);
      }
      return existing;
    },
    deleteMany: async (args) => {
      const where = args?.where as Record<string, unknown> | undefined;
      let count = 0;
      for (const [id, order] of store.orders.entries()) {
        if (matchesOrderWhere(order, where)) {
          store.orders.delete(id);
          for (const [itemId, item] of store.orderItems.entries()) {
            if (item.orderId === id) store.orderItems.delete(itemId);
          }
          count += 1;
        }
      }
      return { count };
    },
    count: async (args) => {
      const where = args?.where as Record<string, unknown> | undefined;
      return Array.from(store.orders.values()).filter((o) => matchesOrderWhere(o, where)).length;
    },
  };

  const orderItemDelegate: MockDelegate<MockOrderItemRecord> = {
    findMany: async (args) => {
      const where = (args?.where ?? {}) as { orderId?: string };
      const rows = Array.from(store.orderItems.values());
      return where.orderId ? rows.filter((i) => i.orderId === where.orderId) : rows;
    },
    findFirst: async (args) => {
      const list = await orderItemDelegate.findMany(args);
      return list[0] ?? null;
    },
    findUnique: async (args) => {
      const where = (args?.where ?? {}) as { id?: string };
      return where.id ? store.orderItems.get(where.id) ?? null : null;
    },
    create: async (args) => {
      const data = (args?.data ?? {}) as Record<string, unknown>;
      const record: MockOrderItemRecord = {
        id: randomUUID(),
        orderId: String(data.orderId ?? ""),
        productId: Number(data.productId ?? 0),
        productName: String(data.productName ?? ""),
        productThumbnail: data.productThumbnail ? String(data.productThumbnail) : null,
        quantity: Number(data.quantity ?? 1),
        unitPrice: Number(data.unitPrice ?? 0),
        subtotal: Number(data.subtotal ?? 0),
      };
      store.orderItems.set(record.id, record);
      return record;
    },
    update: async (args) => (args?.data ?? {}) as unknown as MockOrderItemRecord,
    updateMany: async () => ({ count: 0 }),
    upsert: async (args) => orderItemDelegate.create({ data: args?.create }),
    delete: async () => ({}),
    deleteMany: async () => ({ count: 0 }),
    count: async () => store.orderItems.size,
  };

  const client: PrismaClientLike = {
    user: userDelegate,
    address: addressDelegate,
    session: sessionDelegate,
    cartItem: cartItemDelegate,
    wishlistItem: wishlistItemDelegate,
    order: orderDelegate,
    orderItem: orderItemDelegate,
    $queryRaw: async () => [],
    $executeRaw: async () => 0,
    $transaction: async (fn) => fn(client),
  };

  return client;
}

export const prisma: PrismaClientLike =
  globalForPrisma.prisma ?? createStatefulMockPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
