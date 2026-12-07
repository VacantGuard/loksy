export type LockboxStatus = "ordered" | "installed" | "active";

export type UserRole = "owner" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

export type KeyHolder = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  code: string;
  notes?: string;
  createdAt: string;
};

export type Lockbox = {
  id: string;
  ownerId: string;
  label: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
  status: LockboxStatus;
  installDate?: string;
  masterCode?: string;
  keyHolders: KeyHolder[];
  createdAt: string;
  updatedAt: string;
};

export type SupportRequest = {
  id: string;
  ownerId: string;
  lockboxId?: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
};

export type InstallRequest = {
  id: string;
  ownerId: string;
  lockboxId?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
  status: "scheduled" | "completed" | "canceled";
  createdAt: string;
};

export type StoreData = {
  users: User[];
  lockboxes: Lockbox[];
  supportRequests: SupportRequest[];
  installRequests: InstallRequest[];
};
