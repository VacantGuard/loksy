import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import type {
  InstallRequest,
  Lockbox,
  StoreData,
  SupportRequest,
  User,
} from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "loksy.json");

declare global {
  // eslint-disable-next-line no-var
  var __loksyStore: StoreData | undefined;
}

async function seedStore(): Promise<StoreData> {
  const passwordHash = await bcrypt.hash("demo1234", 10);
  const ownerId = randomUUID();
  const now = new Date().toISOString();

  const lockboxId = randomUUID();
  const store: StoreData = {
    users: [
      {
        id: ownerId,
        email: "owner@loksy.demo",
        name: "Demo Owner",
        passwordHash,
        createdAt: now,
      },
    ],
    lockboxes: [
      {
        id: lockboxId,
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
            phone: "(312) 555-0142",
            code: "7731",
            notes: "Property manager",
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: randomUUID(),
        ownerId,
        label: "Wicker Park storefront",
        addressLine1: "1569 N Milwaukee Ave",
        city: "Chicago",
        state: "IL",
        zip: "60622",
        status: "ordered",
        keyHolders: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    supportRequests: [],
    installRequests: [],
  };

  return store;
}

async function readFromDisk(): Promise<StoreData | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as StoreData;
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

async function getStore(): Promise<StoreData> {
  if (globalThis.__loksyStore) {
    return globalThis.__loksyStore;
  }

  const fromDisk = await readFromDisk();
  if (fromDisk) {
    globalThis.__loksyStore = fromDisk;
    return fromDisk;
  }

  const seeded = await seedStore();
  globalThis.__loksyStore = seeded;
  await writeToDisk(seeded);
  return seeded;
}

async function saveStore(store: StoreData): Promise<void> {
  globalThis.__loksyStore = store;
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
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  await saveStore(store);
  return user;
}

export async function listLockboxes(ownerId: string): Promise<Lockbox[]> {
  const store = await getStore();
  return store.lockboxes
    .filter((b) => b.ownerId === ownerId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
}): Promise<{ request: InstallRequest; lockbox: Lockbox }> {
  const store = await getStore();
  const now = new Date().toISOString();

  const request: InstallRequest = {
    id: randomUUID(),
    ownerId: input.ownerId,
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
    id: randomUUID(),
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
    createdAt: now,
    updatedAt: now,
  };

  store.installRequests.push(request);
  store.lockboxes.push(lockbox);
  await saveStore(store);
  return { request, lockbox };
}

export async function updateLockboxStatus(
  ownerId: string,
  id: string,
  status: Lockbox["status"],
): Promise<Lockbox | null> {
  const store = await getStore();
  const box = store.lockboxes.find((b) => b.id === id && b.ownerId === ownerId);
  if (!box) return null;
  box.status = status;
  box.updatedAt = new Date().toISOString();
  if (status === "installed" || status === "active") {
    box.installDate = box.installDate ?? new Date().toISOString().slice(0, 10);
  }
  if (status === "active" && !box.masterCode) {
    box.masterCode = String(Math.floor(1000 + Math.random() * 9000));
  }
  await saveStore(store);
  return box;
}

export async function addKeyHolder(
  ownerId: string,
  lockboxId: string,
  input: {
    name: string;
    phone?: string;
    email?: string;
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
    phone: input.phone?.trim() || undefined,
    email: input.email?.trim() || undefined,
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
  const request: SupportRequest = {
    id: randomUUID(),
    ownerId: input.ownerId,
    lockboxId: input.lockboxId || undefined,
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: "open",
    createdAt: new Date().toISOString(),
  };
  store.supportRequests.push(request);
  await saveStore(store);
  return request;
}

export async function listSupportRequests(
  ownerId: string,
): Promise<SupportRequest[]> {
  const store = await getStore();
  return store.supportRequests
    .filter((r) => r.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listInstallRequests(
  ownerId: string,
): Promise<InstallRequest[]> {
  const store = await getStore();
  return store.installRequests
    .filter((r) => r.ownerId === ownerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function verifyPassword(
  user: User,
  password: string,
): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash);
}
