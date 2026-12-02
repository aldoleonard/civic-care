import crypto from "node:crypto";

const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const attemptStore = new Map<string, AttemptRecord>();

function getChallengeSecret(): string {
  const configured = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (configured && configured.trim().length > 0) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET atau NEXTAUTH_SECRET wajib disetel pada lingkungan produksi."
    );
  }
  return "civiccare-local-challenge-fallback-key";
}

export interface SignedHumanChallenge {
  question: string;
  token: string;
}

export function createHumanChallenge(): SignedHumanChallenge {
  const isAddition = crypto.randomInt(0, 2) === 0;
  let a: number;
  let b: number;
  let answer: number;
  let question: string;

  if (isAddition) {
    a = crypto.randomInt(3, 12);
    b = crypto.randomInt(2, 10);
    answer = a + b;
    question = `${a} + ${b}`;
  } else {
    a = crypto.randomInt(8, 18);
    b = crypto.randomInt(2, a - 1);
    answer = a - b;
    question = `${a} - ${b}`;
  }

  const expiresAt = Date.now() + CHALLENGE_TTL_MS;
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `${answer}:${expiresAt}:${nonce}`;
  const sig = crypto
    .createHmac("sha256", getChallengeSecret())
    .update(payload)
    .digest("hex");

  const token = Buffer.from(`${expiresAt}:${nonce}:${sig}`, "utf8").toString(
    "base64url"
  );

  return { question, token };
}

export function verifyHumanChallenge(
  token: string | undefined,
  rawAnswer: string | undefined
): { valid: boolean; error?: string } {
  if (!token || !rawAnswer?.trim()) {
    return {
      valid: false,
      error: "Lengkapi jawaban verifikasi keamanan terlebih dahulu.",
    };
  }

  const parsedAnswer = Number.parseInt(rawAnswer.trim(), 10);
  if (!Number.isFinite(parsedAnswer)) {
    return {
      valid: false,
      error: "Jawaban verifikasi keamanan harus berupa angka.",
    };
  }

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [expiresAtStr, nonce, providedSig] = decoded.split(":");
    const expiresAt = Number(expiresAtStr);

    if (!expiresAtStr || !nonce || !providedSig || !Number.isFinite(expiresAt)) {
      return {
        valid: false,
        error: "Token verifikasi tidak valid. Muat ulang soal keamanan.",
      };
    }

    if (Date.now() > expiresAt) {
      return {
        valid: false,
        error: "Soal verifikasi telah kedaluwarsa. Klik muat ulang soal.",
      };
    }

    const expectedPayload = `${parsedAnswer}:${expiresAt}:${nonce}`;
    const expectedSig = crypto
      .createHmac("sha256", getChallengeSecret())
      .update(expectedPayload)
      .digest("hex");

    const aBuf = Buffer.from(providedSig, "utf8");
    const bBuf = Buffer.from(expectedSig, "utf8");

    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      return {
        valid: false,
        error: "Jawaban verifikasi keamanan belum tepat. Silakan coba lagi.",
      };
    }

    return { valid: true };
  } catch {
    return {
      valid: false,
      error: "Verifikasi keamanan gagal diproses. Muat ulang soal.",
    };
  }
}

export function checkLoginLockout(email: string): {
  locked: boolean;
  retryAfterMinutes?: number;
} {
  const key = email.trim().toLowerCase();
  const record = attemptStore.get(key);
  if (!record) return { locked: false };

  const now = Date.now();
  if (record.lockedUntil && now < record.lockedUntil) {
    const retryAfterMinutes = Math.max(
      1,
      Math.ceil((record.lockedUntil - now) / 60000)
    );
    return { locked: true, retryAfterMinutes };
  }

  if (
    (record.lockedUntil && now >= record.lockedUntil) ||
    now - record.firstAttemptAt > LOCKOUT_WINDOW_MS
  ) {
    attemptStore.delete(key);
  }

  return { locked: false };
}

export function recordFailedLogin(email: string): {
  remainingAttempts: number;
  locked: boolean;
} {
  const key = email.trim().toLowerCase();
  const now = Date.now();
  const existing = attemptStore.get(key);

  if (!existing || now - existing.firstAttemptAt > LOCKOUT_WINDOW_MS) {
    attemptStore.set(key, {
      count: 1,
      firstAttemptAt: now,
      lockedUntil: null,
    });
    return { remainingAttempts: MAX_FAILED_ATTEMPTS - 1, locked: false };
  }

  const nextCount = existing.count + 1;
  const shouldLock = nextCount >= MAX_FAILED_ATTEMPTS;

  attemptStore.set(key, {
    count: nextCount,
    firstAttemptAt: existing.firstAttemptAt,
    lockedUntil: shouldLock ? now + LOCKOUT_DURATION_MS : null,
  });

  return {
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - nextCount),
    locked: shouldLock,
  };
}

export function clearFailedLogins(email: string): void {
  attemptStore.delete(email.trim().toLowerCase());
}
