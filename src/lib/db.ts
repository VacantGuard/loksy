import "server-only";

import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { createHash, randomBytes, randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { cacheTag } from "next/cache";
import {
  canAddOwnerBox,
  complimentaryRelocationAvailable,
  ownerPlan,
  ownerPlanId,
} from "./membership-entitlements";
import {
  currentBillingPeriodKey,
  getMembershipPlan,
  type MembershipPlanId,
} from "./membership-plans";
import {
  convertLockTotal,
  newLockTotal,
  PRICING,
  type LivePricing,
} from "./pricing";
import type {
  InstallRequest,
  Lockbox,
  LockboxPhoto,
  Order,
  PasswordResetToken,
  Payment,
  PricingSettings,
  RelocationRedemption,
  StoreData,
  SupportMessage,
  SupportRequest,
  User,
} from "./types";
import { deleteLockboxPhotoFile } from "./lockbox-photos";
import { getTursoEnv, readStoreFromTurso, writeStoreToTurso } from "./turso";

// Local: .data under the repo. On Vercel, /var/task is read-only — use /tmp.
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "loksy-data")
  : path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "loksy.json");

declare global {
  // eslint-disable-next-line no-var
  var __loksyStore: StoreData | undefined;
  // eslint-disable-next-line no-var
  var __loksyBootstrapSynced: string | undefined;
}

function emptyStore(): StoreData {
  return {
    users: [],
    lockboxes: [],
    supportRequests: [],
    installRequests: [],
    orders: [],
    payments: [],
    passwordResetTokens: [],
    relocationRedemptions: [],
  };
}

async function seedStore(): Promise<StoreData> {
  // Never ship known demo passwords into production data.
  if (process.env.NODE_ENV === "production") {
    return emptyStore();
  }

  const passwordHash = await bcrypt.hash("demo1234", 10);
  const ownerId = randomUUID();
  const now = new Date().toISOString();

  const lincolnId = randomUUID();
  const wickerId = randomUUID();
  const lincolnInstallId = randomUUID();
  const wickerInstallId = randomUUID();
  const lincolnOrderId = randomUUID();
  const wickerOrderId = randomUUID();
  const subOrderId = randomUUID();
  const upcoming = new Date();
  upcoming.setDate(upcoming.getDate() + 3);
  const upcomingDate = upcoming.toISOString().slice(0, 10);
  const paidAt = new Date("2026-11-10T16:20:00.000Z").toISOString();
  const subPaidAt = new Date("2026-12-01T12:00:00.000Z").toISOString();

  const store: StoreData = {
    users: [
      {
        id: ownerId,
        email: "owner@loksy.demo",
        name: "Demo Owner",
        passwordHash,
        role: "owner",
        membershipActive: true,
        membershipPlanId: "starter",
        createdAt: now,
      },
      {
        id: randomUUID(),
        email: "admin@loksy.demo",
        name: "Loksy Admin",
        passwordHash,
        role: "admin",
        createdAt: now,
      },
    ],
    lockboxes: [
      {
        id: lincolnId,
        ownerId,
        label: "Lincoln Park unit",
        addressLine1: "2140 N Halsted St",
        city: "Chicago",
        state: "IL",
        zip: "60614",
        status: "active",
        installDate: "2026-11-12",
        masterCode: "4829",
        keyHolders: [
          {
            id: randomUUID(),
            name: "Jordan Rivera",
            email: "jordan.rivera@example.com",
            code: "7731",
            notes: "Property manager",
            createdAt: now,
          },
        ],
        photos: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: wickerId,
        ownerId,
        label: "Wicker Park storefront",
        addressLine1: "1569 N Milwaukee Ave",
        city: "Chicago",
        state: "IL",
        zip: "60622",
        status: "ordered",
        installDate: upcomingDate,
        keyHolders: [],
        photos: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    supportRequests: [
      {
        id: randomUUID(),
        ownerId,
        lockboxId: lincolnId,
        subject: "Code reset for cleaner",
        messages: [
          {
            id: randomUUID(),
            authorRole: "owner",
            authorId: ownerId,
            body: "Need a temporary code for the Friday cleaning crew.",
            createdAt: now,
          },
        ],
        status: "open",
        createdAt: now,
        updatedAt: now,
      },
    ],
    installRequests: [
      {
        id: lincolnInstallId,
        ownerId,
        lockboxId: lincolnId,
        addressLine1: "2140 N Halsted St",
        city: "Chicago",
        state: "IL",
        zip: "60614",
        preferredDate: "2026-11-12",
        preferredWindow: "flexible",
        notes: "Mounted on alley gate",
        status: "completed",
        createdAt: now,
      },
      {
        id: wickerInstallId,
        ownerId,
        lockboxId: wickerId,
        addressLine1: "1569 N Milwaukee Ave",
        city: "Chicago",
        state: "IL",
        zip: "60622",
        preferredDate: upcomingDate,
        preferredWindow: "flexible",
        notes: "Storefront — call ahead",
        status: "scheduled",
        createdAt: now,
      },
    ],
    orders: [
      {
        id: lincolnOrderId,
        ownerId,
        lockboxId: lincolnId,
        installRequestId: lincolnInstallId,
        kind: "install",
        description: "Install & setup · Lincoln Park unit",
        amount: PRICING.flatFeeAmount,
        currency: PRICING.currency,
        status: "fulfilled",
        createdAt: paidAt,
      },
      {
        id: wickerOrderId,
        ownerId,
        lockboxId: wickerId,
        installRequestId: wickerInstallId,
        kind: "install",
        description: "Install & setup · Wicker Park storefront",
        amount: PRICING.flatFeeAmount,
        currency: PRICING.currency,
        status: "open",
        createdAt: now,
      },
      {
        id: subOrderId,
        ownerId,
        kind: "subscription",
        description: "Loksy owner plan · Dec 2026",
        amount: PRICING.subscriptionAmount,
        currency: PRICING.currency,
        status: "fulfilled",
        createdAt: subPaidAt,
      },
    ],
    payments: [
      {
        id: randomUUID(),
        ownerId,
        orderId: lincolnOrderId,
        amount: PRICING.flatFeeAmount,
        currency: PRICING.currency,
        status: "succeeded",
        method: "sample",
        externalId: "sample-checkout-lincoln",
        description: "Install fee · Lincoln Park unit",
        createdAt: paidAt,
      },
      {
        id: randomUUID(),
        ownerId,
        orderId: subOrderId,
        amount: PRICING.subscriptionAmount,
        currency: PRICING.currency,
        status: "succeeded",
        method: "sample",
        externalId: "sample-checkout-sub-dec",
        description: "Owner plan · Dec 2026",
        createdAt: subPaidAt,
      },
      {
        id: randomUUID(),
        ownerId,
        orderId: wickerOrderId,
        amount: PRICING.flatFeeAmount,
        currency: PRICING.currency,
        status: "pending",
        method: "sample",
        description: "Install fee · Wicker Park storefront",
        createdAt: now,
      },
    ],
  };

  return store;
}

/** Upgrade legacy single-message tickets into a chat thread. */
function normalizeSupportRequest(
  raw: SupportRequest & { message?: string },
): SupportRequest {
  const messages: SupportMessage[] =
    Array.isArray(raw.messages) && raw.messages.length > 0
      ? raw.messages
      : raw.message
        ? [
            {
              id: `${raw.id}-legacy`,
              authorRole: "owner",
              authorId: raw.ownerId,
              body: raw.message,
              createdAt: raw.createdAt,
            },
          ]
        : [];
  return {
    ...raw,
    messages,
    updatedAt: raw.updatedAt ?? raw.createdAt,
  };
}

function normalizeStore(raw: StoreData): StoreData {
  return {
    ...raw,
    supportRequests: (raw.supportRequests ?? []).map(normalizeSupportRequest),
    orders: raw.orders ?? [],
    payments: raw.payments ?? [],
    passwordResetTokens: raw.passwordResetTokens ?? [],
    relocationRedemptions: raw.relocationRedemptions ?? [],
    settings: raw.settings ?? {},
  };
}

function clampMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.max(0, Math.round(amount));
}

/** Live pricing: defaults from code, overridden by admin settings. */
export async function getLivePricing(): Promise<LivePricing> {
  "use cache";
  cacheTag("pricing");

  const store = await getStore();
  const overrides = store.settings?.pricing ?? {};
  return {
    ...PRICING,
    lockboxAmount: clampMoney(
      overrides.lockboxAmount ?? PRICING.lockboxAmount,
    ),
    installFeeAmount: clampMoney(
      overrides.installFeeAmount ?? PRICING.installFeeAmount,
    ),
    conversionFeeAmount: clampMoney(
      overrides.conversionFeeAmount ?? PRICING.conversionFeeAmount,
    ),
    // Membership tier prices live in membership-plans.ts — never take the
    // legacy admin membershipAmount override (old $7) for public copy.
    subscriptionAmount: PRICING.subscriptionAmount,
    flatFeeAmount: clampMoney(
      (overrides.lockboxAmount ?? PRICING.lockboxAmount) +
        (overrides.installFeeAmount ?? PRICING.installFeeAmount),
    ),
    additionalBoxAmount: clampMoney(
      (overrides.lockboxAmount ?? PRICING.lockboxAmount) +
        (overrides.installFeeAmount ?? PRICING.installFeeAmount),
    ),
  };
}

export async function updatePricingSettings(
  input: PricingSettings,
): Promise<LivePricing> {
  const store = await getStore();
  const next: PricingSettings = { ...(store.settings?.pricing ?? {}) };

  if (input.membershipAmount !== undefined) {
    next.membershipAmount = clampMoney(input.membershipAmount);
  }
  if (input.lockboxAmount !== undefined) {
    next.lockboxAmount = clampMoney(input.lockboxAmount);
  }
  if (input.installFeeAmount !== undefined) {
    next.installFeeAmount = clampMoney(input.installFeeAmount);
  }
  if (input.conversionFeeAmount !== undefined) {
    next.conversionFeeAmount = clampMoney(input.conversionFeeAmount);
  }

  store.settings = { ...(store.settings ?? {}), pricing: next };
  await saveStore(store);
  return getLivePricing();
}

async function readFromDisk(): Promise<StoreData | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return normalizeStore(JSON.parse(raw) as StoreData);
  } catch {
    return null;
  }
}

async function writeToDisk(store: StoreData): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Serverless / read-only FS: keep in-memory only
  }
}

/**
 * Create/sync the admin from host secrets (never hardcoded).
 * Set BOOTSTRAP_ADMIN_EMAIL + BOOTSTRAP_ADMIN_PASSWORD (min 8 chars).
 * If the admin already exists, keep the password hash aligned with the secret
 * (once per process) so rotating the host secret actually unlocks login.
 */
async function ensureEnvBootstrapAdmin(store: StoreData): Promise<StoreData> {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase() || "";
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || "";
  if (!email || password.length < 8) return store;

  // Hash the secret so same-length password rotations still re-sync.
  const syncKey = `${email}:${createHash("sha256").update(password).digest("hex")}`;
  const existing = store.users.find((u) => u.email.toLowerCase() === email);

  if (!existing) {
    const now = new Date().toISOString();
    const admin: User = {
      id: randomUUID(),
      email,
      name: "Loksy Admin",
      passwordHash: await bcrypt.hash(password, 10),
      role: "admin",
      createdAt: now,
    };
    globalThis.__loksyBootstrapSynced = syncKey;
    return { ...store, users: [...store.users, admin] };
  }

  if (globalThis.__loksyBootstrapSynced === syncKey) {
    return store;
  }

  const matches = await bcrypt.compare(password, existing.passwordHash);
  globalThis.__loksyBootstrapSynced = syncKey;
  if (matches) return store;

  const passwordHash = await bcrypt.hash(password, 10);
  return {
    ...store,
    users: store.users.map((u) =>
      u.id === existing.id
        ? { ...u, passwordHash, role: "admin" as const }
        : u,
    ),
  };
}

/** True for live production traffic — not preview, and not `next build` prerender. */
function shouldRequireTurso(): boolean {
  if (process.env.VERCEL_ENV !== "production") return false;
  // Homepage pricing reads the store during prerender; don't fail the build
  // when Turso env is still being wired up.
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  return true;
}

function assertProductionTurso(): void {
  if (!shouldRequireTurso()) return;
  const env = getTursoEnv();
  if (env.configured) return;
  throw new Error(
    `Production requires ${env.missing.join(" and ")}. Accounts cannot persist without Turso.`,
  );
}

async function loadRawStore(): Promise<StoreData> {
  // Turso: always read remote so published instances share one store.
  if (getTursoEnv().configured) {
    const remote = await readStoreFromTurso();
    if (remote) return normalizeStore(remote);
    const seeded = await seedStore();
    const wrote = await writeStoreToTurso(seeded);
    if (!wrote && shouldRequireTurso()) {
      throw new Error(
        "Could not initialize Turso store. Check TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
      );
    }
    return seeded;
  }

  // Reads may fall back to memory during build/preview. Writes still assert.
  if (globalThis.__loksyStore) {
    return globalThis.__loksyStore;
  }

  const fromDisk = await readFromDisk();
  if (fromDisk) return fromDisk;

  const seeded = await seedStore();
  await writeToDisk(seeded);
  return seeded;
}

async function getStore(): Promise<StoreData> {
  const raw = await loadRawStore();
  const withAdmin = await ensureEnvBootstrapAdmin(raw);
  if (withAdmin !== raw) {
    // Bootstrap may run while reading pricing on public pages. Persist when
    // Turso is available; otherwise keep in-memory so marketing prerender /
    // homepage still load while Turso env is being configured.
    if (getTursoEnv().configured || !shouldRequireTurso()) {
      await saveStore(withAdmin);
    } else {
      globalThis.__loksyStore = withAdmin;
      console.error(
        "[loksy:store] bootstrap admin in-memory only; set TURSO_DATABASE_URL",
      );
    }
    return withAdmin;
  }
  globalThis.__loksyStore = withAdmin;
  return withAdmin;
}

async function saveStore(store: StoreData): Promise<void> {
  globalThis.__loksyStore = store;
  if (getTursoEnv().configured) {
    const wrote = await writeStoreToTurso(store);
    if (!wrote && shouldRequireTurso()) {
      throw new Error(
        "Could not persist data to Turso. Check TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
      );
    }
    return;
  }
  assertProductionTurso();
  await writeToDisk(store);
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const store = await getStore();
  return (
    store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
    null
  );
}

export async function findUserById(id: string): Promise<User | null> {
  const store = await getStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
}): Promise<User> {
  const store = await getStore();
  const existing = store.users.find(
    (u) => u.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (existing) {
    throw new Error("An account with that email already exists.");
  }

  const user: User = {
    id: randomUUID(),
    email: input.email.trim().toLowerCase(),
    name: input.name.trim(),
    passwordHash: await bcrypt.hash(input.password, 10),
    role: "owner",
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  await saveStore(store);
  return user;
}

function membershipActiveForUser(
  user: User | undefined,
  orders: Order[],
): boolean {
  if (!user || user.role === "admin") return false;
  // Explicit flag wins after subscribe/unsubscribe.
  if (user.membershipActive === true) return true;
  if (user.membershipActive === false) return false;
  // Legacy: no flag set — infer from fulfilled subscription orders.
  return orders.some(
    (o) =>
      o.ownerId === user.id &&
      o.kind === "subscription" &&
      o.status === "fulfilled",
  );
}

export async function ownerHasMembership(ownerId: string): Promise<boolean> {
  const store = await getStore();
  const user = store.users.find((u) => u.id === ownerId);
  return membershipActiveForUser(user, store.orders);
}

export type OwnerMembership = {
  active: boolean;
  planId: MembershipPlanId;
  planName: string;
  planAmount: number;
  maxActiveBoxes: number;
  activeBoxCount: number;
  periodKey: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  cancelAtPeriodEnd: boolean;
};

export type MembershipTally = {
  active: number;
  inactive: number;
  cancelAtPeriodEnd: number;
  totalOwners: number;
};

export async function getOwnerMembership(
  ownerId: string,
): Promise<OwnerMembership> {
  const store = await getStore();
  const user = store.users.find((u) => u.id === ownerId);
  const plan = ownerPlan(user);
  const activeBoxCount = store.lockboxes.filter(
    (b) => b.ownerId === ownerId && lockboxHasCompletedPayment(store, b.id),
  ).length;
  return {
    active: membershipActiveForUser(user, store.orders),
    planId: plan.id,
    planName: plan.name,
    planAmount: plan.amount,
    maxActiveBoxes: plan.maxActiveBoxes,
    activeBoxCount,
    periodKey: currentBillingPeriodKey(),
    stripeCustomerId: user?.stripeCustomerId,
    stripeSubscriptionId: user?.stripeSubscriptionId,
    cancelAtPeriodEnd: Boolean(user?.membershipCancelAtPeriodEnd),
  };
}

/** Admin tally of owner memberships (active vs not). */
export async function tallyMemberships(): Promise<MembershipTally> {
  const store = await getStore();
  const owners = store.users.filter((u) => (u.role ?? "owner") === "owner");
  let active = 0;
  let cancelAtPeriodEnd = 0;
  for (const owner of owners) {
    if (membershipActiveForUser(owner, store.orders)) {
      active += 1;
      if (owner.membershipCancelAtPeriodEnd) cancelAtPeriodEnd += 1;
    }
  }
  return {
    active,
    inactive: owners.length - active,
    cancelAtPeriodEnd,
    totalOwners: owners.length,
  };
}

export async function setOwnerMembership(
  ownerId: string,
  active: boolean,
  extras?: {
    planId?: MembershipPlanId | null;
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
    cancelAtPeriodEnd?: boolean;
  },
): Promise<void> {
  const store = await getStore();
  const user = store.users.find((u) => u.id === ownerId);
  if (!user || user.role !== "owner") return;
  user.membershipActive = active;
  if (extras?.planId) {
    user.membershipPlanId = extras.planId;
  } else if (active && !user.membershipPlanId) {
    user.membershipPlanId = ownerPlanId(user);
  }
  if (extras?.stripeCustomerId !== undefined) {
    user.stripeCustomerId = extras.stripeCustomerId || undefined;
  }
  if (extras?.stripeSubscriptionId !== undefined) {
    user.stripeSubscriptionId = extras.stripeSubscriptionId || undefined;
  }
  if (extras?.cancelAtPeriodEnd !== undefined) {
    user.membershipCancelAtPeriodEnd = extras.cancelAtPeriodEnd;
  }
  if (!active) {
    user.membershipCancelAtPeriodEnd = false;
    if (extras?.stripeSubscriptionId === undefined) {
      user.stripeSubscriptionId = undefined;
    }
  }
  await saveStore(store);
}

export async function getLockboxRelocationStatus(
  ownerId: string,
  lockboxId: string,
): Promise<{
  complimentaryAvailable: boolean;
  /** Claimed this period but setup is still scheduled — owner can change address. */
  pendingAmendable: boolean;
  periodKey: string;
  planName: string;
}> {
  const store = await getStore();
  const user = store.users.find((u) => u.id === ownerId);
  const periodKey = currentBillingPeriodKey();
  const complimentaryAvailable = complimentaryRelocationAvailable({
    redemptions: store.relocationRedemptions ?? [],
    ownerId,
    lockboxId,
    periodKey,
  });
  const pendingAmendable =
    !complimentaryAvailable &&
    store.installRequests.some(
      (r) =>
        r.lockboxId === lockboxId &&
        r.ownerId === ownerId &&
        r.status === "scheduled",
    );
  return {
    complimentaryAvailable,
    pendingAmendable,
    periodKey,
    planName: ownerPlan(user).name,
  };
}

export async function findOwnerByStripeCustomerId(
  customerId: string,
): Promise<User | null> {
  const store = await getStore();
  return store.users.find((u) => u.stripeCustomerId === customerId) ?? null;
}

export async function findOwnerByStripeSubscriptionId(
  subscriptionId: string,
): Promise<User | null> {
  const store = await getStore();
  return (
    store.users.find((u) => u.stripeSubscriptionId === subscriptionId) ?? null
  );
}

export async function recordMembershipCycle(input: {
  ownerId: string;
  amount: number;
  description: string;
  method: Payment["method"];
  externalId?: string;
  status?: Payment["status"];
}): Promise<{ order: Order; payment: Payment }> {
  const store = await getStore();
  const now = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    ownerId: input.ownerId,
    kind: "subscription",
    description: input.description,
    amount: input.amount,
    currency: PRICING.currency,
    status: input.status === "succeeded" || !input.status ? "fulfilled" : "open",
    createdAt: now,
  };
  const payment: Payment = {
    id: randomUUID(),
    ownerId: input.ownerId,
    orderId: order.id,
    amount: input.amount,
    currency: PRICING.currency,
    status: input.status ?? "succeeded",
    method: input.method,
    externalId: input.externalId,
    description: input.description,
    createdAt: now,
  };
  store.orders.push(order);
  store.payments.push(payment);
  await saveStore(store);
  return { order, payment };
}

/** True once the install order for this lock is paid (or legacy with no order). */
function lockboxHasCompletedPayment(
  store: StoreData,
  lockboxId: string,
): boolean {
  const installOrders = store.orders.filter(
    (o) => o.lockboxId === lockboxId && o.kind === "install",
  );
  // Legacy lockboxes without an install order are treated as already paid.
  if (installOrders.length === 0) return true;

  return installOrders.some((order) => {
    if (order.status === "fulfilled") return true;
    return store.payments.some(
      (p) => p.orderId === order.id && p.status === "succeeded",
    );
  });
}

/**
 * Owner terminal lock list. Unpaid (pre-checkout) locks stay hidden until
 * Stripe/sample payment succeeds — pass `includeUnpaid` for fee/pricing checks.
 */
export async function listLockboxes(
  ownerId: string,
  options?: { includeUnpaid?: boolean },
): Promise<Lockbox[]> {
  const store = await getStore();
  return store.lockboxes
    .filter((b) => b.ownerId === ownerId)
    .filter(
      (b) =>
        options?.includeUnpaid === true ||
        lockboxHasCompletedPayment(store, b.id),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Whether this owner lock has a completed install payment. */
export async function isOwnerLockboxPaid(
  ownerId: string,
  lockboxId: string,
): Promise<boolean> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) => b.id === lockboxId && b.ownerId === ownerId,
  );
  if (!box) return false;
  return lockboxHasCompletedPayment(store, lockboxId);
}

/** Open install order for a lock — used to resume unpaid checkout. */
export async function getOpenInstallOrderForLockbox(
  ownerId: string,
  lockboxId: string,
): Promise<Order | null> {
  const store = await getStore();
  const order = store.orders.find(
    (o) =>
      o.ownerId === ownerId &&
      o.lockboxId === lockboxId &&
      o.kind === "install" &&
      o.status === "open",
  );
  return order ?? null;
}

export async function getLockbox(
  ownerId: string,
  id: string,
): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find((b) => b.id === id && b.ownerId === ownerId);
  return box ?? null;
}

export async function createInstallRequest(input: {
  ownerId: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
  label?: string;
  /**
   * activation/additional: lockbox + install ($90).
   * convert: $5 with membership, or $5 + $40 install without.
   */
  feeKind?: "activation" | "additional" | "convert";
  hasMembership?: boolean;
}): Promise<{ request: InstallRequest; lockbox: Lockbox }> {
  const store = await getStore();
  const now = new Date().toISOString();
  const owner = store.users.find((u) => u.id === input.ownerId);
  const feeKind =
    input.feeKind ??
    (store.lockboxes.some((b) => b.ownerId === input.ownerId)
      ? "additional"
      : "activation");
  const hasMembership =
    input.hasMembership ?? membershipActiveForUser(owner, store.orders);
  const slot = canAddOwnerBox({
    user: owner,
    membershipActive: hasMembership,
    boxes: store.lockboxes,
    ownerId: input.ownerId,
  });
  if (!slot.ok) {
    throw new Error(slot.error);
  }
  const pricing = await getLivePricing();
  const orderAmount =
    feeKind === "convert"
      ? convertLockTotal(hasMembership, pricing)
      : newLockTotal(pricing);
  const orderDescription =
    feeKind === "convert"
      ? hasMembership
        ? `${pricing.conversionFeeLabel} · ${input.label?.trim() || input.addressLine1.trim()}`
        : `${pricing.conversionFeeLabel} + ${pricing.installFeeLabel} · ${input.label?.trim() || input.addressLine1.trim()}`
      : `${pricing.lockboxLabel} + ${pricing.installFeeLabel} · ${input.label?.trim() || input.addressLine1.trim()}`;

  const lockboxId = randomUUID();

  const request: InstallRequest = {
    id: randomUUID(),
    ownerId: input.ownerId,
    lockboxId,
    addressLine1: input.addressLine1.trim(),
    addressLine2: input.addressLine2?.trim() || undefined,
    city: input.city.trim(),
    state: input.state.trim(),
    zip: input.zip.trim(),
    preferredDate: input.preferredDate,
    preferredWindow: input.preferredWindow,
    notes: input.notes?.trim() || undefined,
    status: "scheduled",
    createdAt: now,
  };

  const lockbox: Lockbox = {
    id: lockboxId,
    ownerId: input.ownerId,
    label: input.label?.trim() || input.addressLine1.trim(),
    addressLine1: request.addressLine1,
    addressLine2: request.addressLine2,
    city: request.city,
    state: request.state,
    zip: request.zip,
    status: "ordered",
    installDate: input.preferredDate,
    keyHolders: [],
    photos: [],
    createdAt: now,
    updatedAt: now,
  };

  const order: Order = {
    id: randomUUID(),
    ownerId: input.ownerId,
    lockboxId,
    installRequestId: request.id,
    kind: "install",
    checkoutKind: feeKind,
    description: orderDescription,
    amount: orderAmount,
    currency: PRICING.currency,
    status: "open",
    createdAt: now,
  };

  store.installRequests.push(request);
  store.lockboxes.push(lockbox);
  store.orders.push(order);
  await saveStore(store);
  return { request, lockbox };
}

export async function getLockboxById(id: string): Promise<Lockbox | null> {
  const store = await getStore();
  return store.lockboxes.find((b) => b.id === id) ?? null;
}

export async function addLockboxPhoto(input: {
  lockboxId: string;
  /** When set, only that owner’s lockbox may be updated. Omit for admin. */
  ownerId?: string;
  photo: Omit<LockboxPhoto, "createdAt"> & { createdAt?: string };
}): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) =>
      b.id === input.lockboxId &&
      (input.ownerId ? b.ownerId === input.ownerId : true),
  );
  if (!box) return null;
  if (!box.photos) box.photos = [];
  box.photos.push({
    ...input.photo,
    createdAt: input.photo.createdAt ?? new Date().toISOString(),
  });
  box.updatedAt = new Date().toISOString();
  await saveStore(store);
  return box;
}

export async function removeLockboxPhoto(input: {
  lockboxId: string;
  photoId: string;
  ownerId?: string;
}): Promise<LockboxPhoto | null> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) =>
      b.id === input.lockboxId &&
      (input.ownerId ? b.ownerId === input.ownerId : true),
  );
  if (!box?.photos) return null;
  const photo = box.photos.find((p) => p.id === input.photoId);
  if (!photo) return null;
  box.photos = box.photos.filter((p) => p.id !== input.photoId);
  box.updatedAt = new Date().toISOString();
  await saveStore(store);
  await deleteLockboxPhotoFile({
    lockboxId: input.lockboxId,
    photoId: photo.id,
    ext: photo.ext,
    blobPathname: photo.blobPathname,
  });
  return photo;
}

export async function removeLockbox(
  ownerId: string,
  id: string,
): Promise<boolean> {
  const store = await getStore();
  const box = store.lockboxes.find((b) => b.id === id && b.ownerId === ownerId);
  if (!box) return false;

  for (const photo of box.photos ?? []) {
    await deleteLockboxPhotoFile({
      lockboxId: id,
      photoId: photo.id,
      ext: photo.ext,
      blobPathname: photo.blobPathname,
    });
  }

  store.lockboxes = store.lockboxes.filter(
    (b) => !(b.id === id && b.ownerId === ownerId),
  );

  for (const request of store.installRequests) {
    if (
      request.lockboxId === id &&
      request.ownerId === ownerId &&
      request.status === "scheduled"
    ) {
      request.status = "canceled";
    }
  }

  for (const order of store.orders) {
    if (
      order.lockboxId === id &&
      order.ownerId === ownerId &&
      order.status === "open"
    ) {
      order.status = "canceled";
    }
  }

  await saveStore(store);
  return true;
}

export async function relocateLockbox(input: {
  ownerId: string;
  lockboxId: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
  label?: string;
}): Promise<{ request: InstallRequest; lockbox: Lockbox } | null> {
  const store = await getStore();
  const owner = store.users.find((u) => u.id === input.ownerId);
  if (!membershipActiveForUser(owner, store.orders)) {
    throw new Error(
      "Active membership is required for complimentary relocation. Subscribe under Billing first.",
    );
  }

  const box = store.lockboxes.find(
    (b) => b.id === input.lockboxId && b.ownerId === input.ownerId,
  );
  if (!box) return null;

  const periodKey = currentBillingPeriodKey();
  const redemptions = store.relocationRedemptions ?? [];
  const complimentaryAvailable = complimentaryRelocationAvailable({
    redemptions,
    ownerId: input.ownerId,
    lockboxId: box.id,
    periodKey,
  });
  const pendingRelocate = store.installRequests.find(
    (r) =>
      r.lockboxId === box.id &&
      r.ownerId === input.ownerId &&
      r.status === "scheduled",
  );
  // First relocate this period claims the allowance. If setup is still
  // scheduled, allow amending the destination without a second claim
  // (covers the NEXT_REDIRECT UI bug that looked like a failed submit).
  if (!complimentaryAvailable && !pendingRelocate) {
    throw new Error(
      "This lockbox already used its complimentary relocation for this billing month. Another box’s unused allowance cannot cover it.",
    );
  }

  const now = new Date().toISOString();
  const amending = !complimentaryAvailable && Boolean(pendingRelocate);

  for (const request of store.installRequests) {
    if (
      request.lockboxId === box.id &&
      request.ownerId === input.ownerId &&
      request.status === "scheduled"
    ) {
      request.status = "canceled";
    }
  }

  box.label = input.label?.trim() || box.label;
  box.addressLine1 = input.addressLine1.trim();
  box.addressLine2 = input.addressLine2?.trim() || undefined;
  box.city = input.city.trim();
  box.state = input.state.trim();
  box.zip = input.zip.trim();
  box.status = "ordered";
  box.installDate = input.preferredDate;
  box.masterCode = undefined;
  box.updatedAt = now;

  const request: InstallRequest = {
    id: randomUUID(),
    ownerId: input.ownerId,
    lockboxId: box.id,
    addressLine1: box.addressLine1,
    addressLine2: box.addressLine2,
    city: box.city,
    state: box.state,
    zip: box.zip,
    preferredDate: input.preferredDate,
    preferredWindow: input.preferredWindow,
    notes: input.notes?.trim() || undefined,
    status: "scheduled",
    createdAt: now,
  };

  store.installRequests.push(request);

  if (!amending) {
    const redemption: RelocationRedemption = {
      id: randomUUID(),
      ownerId: input.ownerId,
      lockboxId: box.id,
      periodKey,
      createdAt: now,
      status: "claimed",
    };
    store.relocationRedemptions = [...redemptions, redemption];
  }

  await saveStore(store);
  return { request, lockbox: box };
}

/** Ops: free a lockbox's complimentary relocation claim for the current period. */
export async function releaseLockboxRelocationRedemption(
  ownerId: string,
  lockboxId: string,
): Promise<{ released: number; periodKey: string }> {
  const store = await getStore();
  const periodKey = currentBillingPeriodKey();
  let released = 0;
  for (const redemption of store.relocationRedemptions ?? []) {
    if (
      redemption.ownerId === ownerId &&
      redemption.lockboxId === lockboxId &&
      redemption.periodKey === periodKey &&
      redemption.status === "claimed"
    ) {
      redemption.status = "released";
      released += 1;
    }
  }
  if (released > 0) {
    await saveStore(store);
  }
  return { released, periodKey };
}

/** Set or replace the 4-digit master unlock code for an owner lockbox. */
export async function setLockboxMasterCode(
  ownerId: string,
  lockboxId: string,
  code: string,
): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) => b.id === lockboxId && b.ownerId === ownerId,
  );
  if (!box) return null;
  box.masterCode = code;
  box.updatedAt = new Date().toISOString();
  await saveStore(store);
  return box;
}

export async function addKeyHolder(
  ownerId: string,
  lockboxId: string,
  input: {
    name: string;
    email: string;
    code: string;
    notes?: string;
  },
): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) => b.id === lockboxId && b.ownerId === ownerId,
  );
  if (!box) return null;

  box.keyHolders.push({
    id: randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    code: input.code.trim(),
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  });
  box.updatedAt = new Date().toISOString();
  await saveStore(store);
  return box;
}

export async function removeKeyHolder(
  ownerId: string,
  lockboxId: string,
  keyHolderId: string,
): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find(
    (b) => b.id === lockboxId && b.ownerId === ownerId,
  );
  if (!box) return null;
  box.keyHolders = box.keyHolders.filter((k) => k.id !== keyHolderId);
  box.updatedAt = new Date().toISOString();
  await saveStore(store);
  return box;
}

export async function createSupportRequest(input: {
  ownerId: string;
  lockboxId?: string;
  subject: string;
  message: string;
}): Promise<SupportRequest> {
  const store = await getStore();
  const now = new Date().toISOString();
  const body = input.message.trim();
  const request: SupportRequest = {
    id: randomUUID(),
    ownerId: input.ownerId,
    lockboxId: input.lockboxId || undefined,
    subject: input.subject.trim(),
    messages: [
      {
        id: randomUUID(),
        authorRole: "owner",
        authorId: input.ownerId,
        body,
        createdAt: now,
      },
    ],
    status: "open",
    createdAt: now,
    updatedAt: now,
  };
  store.supportRequests.push(request);
  await saveStore(store);
  return request;
}

export async function getSupportRequest(
  id: string,
  ownerId?: string,
): Promise<SupportRequest | null> {
  const store = await getStore();
  const request = store.supportRequests.find((r) => r.id === id);
  if (!request) return null;
  if (ownerId && request.ownerId !== ownerId) return null;
  return normalizeSupportRequest(request);
}

export async function addSupportMessage(input: {
  requestId: string;
  authorRole: SupportMessage["authorRole"];
  authorId: string;
  body: string;
  /** When author is owner, must match the ticket owner. */
  ownerId?: string;
}): Promise<SupportRequest | null> {
  const store = await getStore();
  const request = store.supportRequests.find((r) => r.id === input.requestId);
  if (!request) return null;
  if (input.ownerId && request.ownerId !== input.ownerId) return null;

  const body = input.body.trim();
  if (!body) return null;

  const normalized = normalizeSupportRequest(request);
  request.messages = normalized.messages;
  const now = new Date().toISOString();
  request.messages.push({
    id: randomUUID(),
    authorRole: input.authorRole,
    authorId: input.authorId,
    body,
    createdAt: now,
  });
  request.updatedAt = now;
  if (input.authorRole === "admin" && request.status === "open") {
    request.status = "in_progress";
  }
  if (input.authorRole === "owner" && request.status === "resolved") {
    request.status = "open";
  }
  await saveStore(store);
  return normalizeSupportRequest(request);
}

export async function listSupportRequests(
  ownerId: string,
): Promise<SupportRequest[]> {
  const store = await getStore();
  return store.supportRequests
    .filter((r) => r.ownerId === ownerId)
    .map(normalizeSupportRequest)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listInstallRequests(
  ownerId: string,
): Promise<InstallRequest[]> {
  const store = await getStore();
  return store.installRequests
    .filter((r) => r.ownerId === ownerId)
    .sort((a, b) => {
      const byDate = a.preferredDate.localeCompare(b.preferredDate);
      if (byDate !== 0) return byDate;
      return a.createdAt.localeCompare(b.createdAt);
    });
}

export async function updateInstallRequestStatus(
  ownerId: string,
  id: string,
  status: InstallRequest["status"],
): Promise<InstallRequest | null> {
  const store = await getStore();
  const request = store.installRequests.find(
    (r) => r.id === id && r.ownerId === ownerId,
  );
  if (!request) return null;
  request.status = status;
  if (status === "completed" && request.lockboxId) {
    const relatedOrders = store.orders.filter((o) => o.installRequestId === id);
    for (const order of relatedOrders) {
      const paid = store.payments.some(
        (p) => p.orderId === order.id && p.status === "succeeded",
      );
      if (order.status === "open" && !paid) {
        // Do not activate locks or fulfill unpaid orders.
        return null;
      }
    }

    const box = store.lockboxes.find(
      (b) => b.id === request.lockboxId && b.ownerId === ownerId,
    );
    if (box) {
      // Admin/ops fulfillment only — never owner self-activate.
      box.status = "active";
      box.installDate = box.installDate ?? request.preferredDate;
      if (!box.masterCode) {
        box.masterCode = String(Math.floor(1000 + Math.random() * 9000));
      }
      box.updatedAt = new Date().toISOString();
    }
    for (const order of relatedOrders) {
      if (order.status === "open") {
        order.status = "fulfilled";
      }
    }
  }
  if (status === "canceled" && request.lockboxId) {
    const periodKey = currentBillingPeriodKey();
    const box = store.lockboxes.find(
      (b) => b.id === request.lockboxId && b.ownerId === ownerId,
    );
    const paid = lockboxHasCompletedPayment(store, request.lockboxId);
    let releasedRelocation = false;
    for (const redemption of store.relocationRedemptions ?? []) {
      if (
        redemption.ownerId === ownerId &&
        redemption.lockboxId === request.lockboxId &&
        redemption.periodKey === periodKey &&
        redemption.status === "claimed"
      ) {
        redemption.status = "released";
        releasedRelocation = true;
      }
    }

    if (box && (paid || releasedRelocation)) {
      // Keep owned/paid locks — cancel only drops the pending setup.
      box.status = "active";
      box.updatedAt = new Date().toISOString();
    } else {
      // Unpaid first activation reservation can be removed.
      store.lockboxes = store.lockboxes.filter(
        (b) => !(b.id === request.lockboxId && b.status === "ordered"),
      );
    }

    for (const order of store.orders) {
      if (order.installRequestId === id && order.status === "open") {
        order.status = "canceled";
      }
    }
    for (const payment of store.payments) {
      if (
        payment.orderId &&
        store.orders.some(
          (o) => o.id === payment.orderId && o.installRequestId === id,
        ) &&
        payment.status === "pending"
      ) {
        payment.status = "failed";
      }
    }
  }
  await saveStore(store);
  return request;
}


export async function listAllInstallRequests(): Promise<InstallRequest[]> {
  const store = await getStore();
  return [...store.installRequests].sort((a, b) => {
    const byStatus =
      Number(a.status !== "scheduled") - Number(b.status !== "scheduled");
    if (byStatus !== 0) return byStatus;
    const byDate = a.preferredDate.localeCompare(b.preferredDate);
    if (byDate !== 0) return byDate;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export async function listAllUsers(): Promise<User[]> {
  const store = await getStore();
  return store.users;
}

export async function listAdminEmails(): Promise<string[]> {
  const store = await getStore();
  return store.users
    .filter((u) => u.role === "admin")
    .map((u) => u.email);
}

export async function updateInstallRequestStatusAsAdmin(
  id: string,
  status: InstallRequest["status"],
): Promise<InstallRequest | null> {
  const store = await getStore();
  const request = store.installRequests.find((r) => r.id === id);
  if (!request) return null;
  return updateInstallRequestStatus(request.ownerId, id, status);
}

export async function verifyPassword(
  user: User,
  password: string,
): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash);
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Create a one-time reset token for an existing account.
 * Returns null when the email is unknown (caller should still show a generic success).
 */
export async function createPasswordResetToken(
  email: string,
): Promise<{ user: User; token: string } | null> {
  const store = await getStore();
  const user =
    store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
    null;
  if (!user) return null;

  const now = Date.now();
  const tokens = (store.passwordResetTokens ?? []).filter(
    (t) => t.userId !== user.id && new Date(t.expiresAt).getTime() > now,
  );
  const token = randomBytes(32).toString("hex");
  const row: PasswordResetToken = {
    id: randomUUID(),
    userId: user.id,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(now + 60 * 60 * 1000).toISOString(),
    createdAt: new Date(now).toISOString(),
  };
  store.passwordResetTokens = [...tokens, row];
  await saveStore(store);
  return { user, token };
}

export async function resetPasswordWithToken(
  token: string,
  password: string,
): Promise<{ ok: true } | { ok: false; reason: "invalid" | "weak" }> {
  if (password.length < 8) return { ok: false, reason: "weak" };

  const store = await getStore();
  const now = Date.now();
  const tokenHash = hashResetToken(token);
  const tokens = store.passwordResetTokens ?? [];
  const match = tokens.find(
    (t) =>
      t.tokenHash === tokenHash && new Date(t.expiresAt).getTime() > now,
  );
  if (!match) return { ok: false, reason: "invalid" };

  const user = store.users.find((u) => u.id === match.userId);
  if (!user) return { ok: false, reason: "invalid" };

  user.passwordHash = await bcrypt.hash(password, 10);
  store.passwordResetTokens = tokens.filter((t) => t.userId !== user.id);
  await saveStore(store);
  return { ok: true };
}

export async function listAllLockboxes(): Promise<Lockbox[]> {
  const store = await getStore();
  return [...store.lockboxes].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

export async function listAllOrders(): Promise<Order[]> {
  const store = await getStore();
  return [...store.orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function listAllPayments(): Promise<Payment[]> {
  const store = await getStore();
  return [...store.payments].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function listAllSupportRequests(): Promise<SupportRequest[]> {
  const store = await getStore();
  return store.supportRequests
    .map(normalizeSupportRequest)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listOwnerOrders(ownerId: string): Promise<Order[]> {
  const store = await getStore();
  return store.orders
    .filter((o) => o.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listOwnerPayments(ownerId: string): Promise<Payment[]> {
  const store = await getStore();
  return store.payments
    .filter((p) => p.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function recordCheckoutPayment(input: {
  ownerId: string;
  amount: number;
  description: string;
  method: Payment["method"];
  externalId?: string;
  status?: Payment["status"];
  orderId?: string;
  lockboxId?: string;
}): Promise<Payment> {
  const store = await getStore();
  const now = new Date().toISOString();

  // Idempotent webhook/sample retries: reuse the existing payment row.
  if (input.externalId) {
    const existing = store.payments.find(
      (p) =>
        p.ownerId === input.ownerId &&
        p.externalId === input.externalId &&
        p.status === (input.status ?? "succeeded"),
    );
    if (existing) {
      if (existing.orderId && existing.status === "succeeded") {
        const order = store.orders.find((o) => o.id === existing.orderId);
        if (order && order.status === "open") {
          order.status = "fulfilled";
          await saveStore(store);
        }
      }
      return existing;
    }
  }

  let orderId = input.orderId;
  if (!orderId && input.lockboxId) {
    orderId = store.orders.find(
      (o) =>
        o.ownerId === input.ownerId &&
        o.lockboxId === input.lockboxId &&
        o.kind === "install" &&
        o.status === "open",
    )?.id;
  }
  if (!orderId) {
    const openInstall = store.orders.find(
      (o) =>
        o.ownerId === input.ownerId &&
        o.kind === "install" &&
        o.status === "open",
    );
    orderId = openInstall?.id;
  }

  // Promote a matching pending row (created when Stripe Checkout started)
  // instead of inserting a second payment for the same session.
  if (input.externalId && input.status === "succeeded") {
    const pending = store.payments.find(
      (p) =>
        p.ownerId === input.ownerId &&
        p.externalId === input.externalId &&
        p.status === "pending",
    );
    if (pending) {
      pending.status = "succeeded";
      pending.amount = input.amount;
      pending.description = input.description;
      if (orderId) pending.orderId = orderId;
      const order = orderId
        ? store.orders.find((o) => o.id === orderId)
        : undefined;
      if (order && order.status === "open") {
        order.status = "fulfilled";
      }
      await saveStore(store);
      return pending;
    }
  }

  const payment: Payment = {
    id: randomUUID(),
    ownerId: input.ownerId,
    orderId,
    amount: input.amount,
    currency: PRICING.currency,
    status: input.status ?? "succeeded",
    method: input.method,
    externalId: input.externalId,
    description: input.description,
    createdAt: now,
  };

  store.payments.push(payment);

  if (orderId && payment.status === "succeeded") {
    const order = store.orders.find((o) => o.id === orderId);
    if (order && order.status === "open") {
      order.status = "fulfilled";
    }
  }

  await saveStore(store);
  return payment;
}

export async function updateSupportStatusAsAdmin(
  id: string,
  status: SupportRequest["status"],
): Promise<SupportRequest | null> {
  const store = await getStore();
  const request = store.supportRequests.find((r) => r.id === id);
  if (!request) return null;
  request.status = status;
  request.updatedAt = new Date().toISOString();
  await saveStore(store);
  return normalizeSupportRequest(request);
}
