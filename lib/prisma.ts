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

interface MockDelegate<T> {
  findMany: (args?: Record<string, unknown>) => Promise<T[]>;
  findFirst: (args?: Record<string, unknown>) => Promise<T | null>;
  findUnique: (args?: Record<string, unknown>) => Promise<T | null>;
  create: (args?: { data?: Record<string, unknown>; select?: Record<string, unknown> }) => Promise<T>;
  update: (args?: { where?: Record<string, unknown>; data?: Record<string, unknown> }) => Promise<T>;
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
    };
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
    update: async (args) => (args?.data ?? {}) as unknown as MockUserAddress,
    updateMany: async () => ({ count: 0 }),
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

  const client: PrismaClientLike = {
    user: userDelegate,
    address: addressDelegate,
    session: sessionDelegate,
    cartItem: cartItemDelegate,
    wishlistItem: wishlistItemDelegate,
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
