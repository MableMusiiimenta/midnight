/**
 * crypto.ts
 *
 * Pure-TypeScript helpers that mirror the Compact circuit arithmetic so that
 * the API can compute commitments & nullifiers off-chain before submitting
 * a transaction.
 *
 * In a production build, these would be replaced by the WASM prover output
 * from `compactc`; they are included here so the rest of the app compiles and
 * runs in a local-dev context without the full Midnight toolchain.
 */

import { createHash, randomBytes } from "crypto";
import type { CredentialPreimage } from "./types";

// ── helpers ──────────────────────────────────────────────────────────────────

function sha256(buf: Buffer): Buffer {
  return createHash("sha256").update(buf).digest();
}

function hexToBytes(hex: string): Buffer {
  return Buffer.from(hex.replace(/^0x/, ""), "hex");
}

function padTo(s: string, len: number): Buffer {
  const b = Buffer.alloc(len, 0);
  const src = Buffer.from(s.slice(0, len));
  src.copy(b);
  return b;
}

function u16BE(n: number): Buffer {
  const b = Buffer.alloc(2);
  b.writeUInt16BE(n);
  return b;
}

function u8(n: number): Buffer {
  return Buffer.from([n & 0xff]);
}

// ── public API ───────────────────────────────────────────────────────────────

/**
 * Compute the on-chain commitment that will be stored in the ledger set.
 * Mirrors the `computeCommitment` pure circuit in credential.compact.
 */
export function computeCommitment(p: CredentialPreimage): string {
  const preimage = Buffer.concat([
    hexToBytes(p.studentId.padStart(64, "0")),   // 32 bytes
    padTo(p.degreeCode, 8),                       //  8 bytes
    u16BE(p.graduationYear),                      //  2 bytes
    padTo(p.institution, 4),                      //  4 bytes
    u8(p.degreeLevel),                            //  1 byte
    hexToBytes(p.salt),                           // 32 bytes
  ]);
  return "0x" + sha256(preimage).toString("hex");
}

/**
 * Compute the nullifier to prevent replay attacks.
 * Mirrors `computeNullifier` in credential.compact.
 */
export function computeNullifier(
  studentId: string,
  salt: string
): string {
  const preimage = Buffer.concat([
    hexToBytes(studentId.padStart(64, "0")),
    hexToBytes(salt),
  ]);
  return "0x" + sha256(preimage).toString("hex");
}

/** Generate a cryptographically random 32-byte salt as a hex string. */
export function generateSalt(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Hash an arbitrary student identifier (e.g. national ID number) so it can
 * be used as the `studentId` witness without leaking the raw value.
 */
export function hashStudentId(rawId: string): string {
  return createHash("sha256").update(rawId).digest("hex");
}
