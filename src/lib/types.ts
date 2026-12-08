export type LockboxStatus = "ordered" | "installed" | "active";

export type UserRole = "owner" | "admin";

export type MembershipPlanId = "starter" | "professional" | "business";

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  /** Active Loksy membership (owner plan). */
  membershipActive?: boolean;
  /** Selected membership tier (starter / professional / business). */
  membershipPlanId?: MembershipPlanId;
  /** Stripe customer id for recurring membership charges. */
  stripeCustomerId?: string;
  /** Stripe subscription id for the owner membership. */
  stripeSubscriptionId?: string;
  /** When true, membership stays active until the current Stripe period ends. */
  membershipCancelAtPeriodEnd?: boolean;
  createdAt: string;
};

/** Complimentary relocation redeemed against one lockbox in a billing period. */
export type RelocationRedemption = {
  id: string;
  ownerId: string;
  lockboxId: string;
  /** Billing period key, e.g. 2026-12 (calendar month until Stripe periods land). */
  periodKey: string;
  createdAt: string;
  /** Reserved for failed/canceled appointments — only "claimed" counts today. */
  status: "claimed" | "released";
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

/** Photo of where a lockbox is installed (Vercel Blob or local .data fallback). */
export type LockboxPhoto = {
  id: string;
  /** Stored filename extension, e.g. jpg / png / webp */
  ext: string;
  contentType: string;
  /** Private Blob pathname when stored in Vercel Blob (preferred on deploy). */
  blobPathname?: string;
  caption?: string;
  uploadedById: string;
  uploadedByRole: UserRole;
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
  /** Install-site photos (owner or admin uploads). */
  photos?: LockboxPhoto[];
  createdAt: string;
  updatedAt: string;
};

export type SupportMessageAuthor = "owner" | "admin";

export type SupportMessage = {
  id: string;
  authorRole: SupportMessageAuthor;
  authorId: string;
  body: string;
  createdAt: string;
};

export type SupportRequest = {
  id: string;
  ownerId: string;
  lockboxId?: string;
  subject: string;
  /**
   * Legacy single-body field from pre-thread tickets.
   * Prefer `messages`; kept so old store rows still load.
   */
  message?: string;
  messages: SupportMessage[];
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  updatedAt: string;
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

export type OrderKind = "install" | "subscription";
export type OrderStatus = "open" | "fulfilled" | "canceled";
/** Install checkout flavor — used to resume unpaid purchase flows. */
export type InstallCheckoutKind = "activation" | "additional" | "convert";

export type Order = {
  id: string;
  ownerId: string;
  lockboxId?: string;
  installRequestId?: string;
  kind: OrderKind;
  /** Present on install orders created after payment-gating landed. */
  checkoutKind?: InstallCheckoutKind;
  description: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  createdAt: string;
};

export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";
export type PaymentMethod = "stripe" | "sample";

export type Payment = {
  id: string;
  ownerId: string;
  orderId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  externalId?: string;
  description: string;
  createdAt: string;
};

/** Admin-editable dollar amounts. Missing fields fall back to PRICING defaults. */
export type PricingSettings = {
  membershipAmount?: number;
  lockboxAmount?: number;
  installFeeAmount?: number;
  conversionFeeAmount?: number;
};

/** One-time password reset token (store the hash, never the raw token). */
export type PasswordResetToken = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
};

export type StoreData = {
  users: User[];
  lockboxes: Lockbox[];
  supportRequests: SupportRequest[];
  installRequests: InstallRequest[];
  orders: Order[];
  payments: Payment[];
  passwordResetTokens?: PasswordResetToken[];
  relocationRedemptions?: RelocationRedemption[];
  settings?: {
    pricing?: PricingSettings;
  };
};
