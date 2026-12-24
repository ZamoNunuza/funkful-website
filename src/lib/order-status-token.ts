import { createHmac, timingSafeEqual } from "node:crypto";

type OrderStatusIdentity = {
  id: string;
  email: string;
  createdAt: string;
};

const TOKEN_LIFETIME_SECONDS = 30 * 24 * 60 * 60;

function getSigningSecret(): string {
  const secret = process.env.ORDER_STATUS_SECRET || process.env.YOCO_SECRET_KEY;
  if (!secret || secret.length < 24) {
    throw new Error("ORDER_STATUS_SECRET (or YOCO_SECRET_KEY) must be configured.");
  }
  return secret;
}

function signature(identity: OrderStatusIdentity, expiresAt: number): Buffer {
  const message = [
    identity.id,
    identity.email.trim().toLowerCase(),
    identity.createdAt,
    String(expiresAt),
  ].join("\n");
  return createHmac("sha256", getSigningSecret()).update(message).digest();
}

/**
 * Creates a 30-day bearer token bound to one persisted order identity.
 * Expiry is derived from createdAt, not the current time, so retries/resumed
 * Yoco checkouts generate the exact same successUrl for the same idempotency key.
 */
export function createOrderStatusToken(identity: OrderStatusIdentity): string {
  const createdAtSeconds = Math.floor(new Date(identity.createdAt).getTime() / 1000);
  const expiresAt = createdAtSeconds + TOKEN_LIFETIME_SECONDS;
  if (!Number.isSafeInteger(createdAtSeconds) || createdAtSeconds <= 0) {
    throw new Error("Cannot create an order status token without a valid order timestamp.");
  }
  return `${expiresAt}.${signature(identity, expiresAt).toString("base64url")}`;
}

/** Validates an order-status token in constant time. */
export function verifyOrderStatusToken(
  identity: OrderStatusIdentity,
  token: string | null | undefined,
): boolean {
  if (!token || token.length > 160) return false;
  const match = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return false;

  const expiresAt = Number(match[1]);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) return false;

  try {
    const supplied = Buffer.from(match[2], "base64url");
    const expected = signature(identity, expiresAt);
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  } catch {
    return false;
  }
}
