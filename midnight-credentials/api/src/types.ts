// ─────────────────────────────────────────────────────────────────────────────
//  Shared types for the Issuer API
// ─────────────────────────────────────────────────────────────────────────────

export type DegreeLevel = 0 | 1 | 2 | 3 | 4;

export const DEGREE_LABELS: Record<DegreeLevel, string> = {
  0: "Certificate",
  1: "Diploma",
  2: "Bachelor",
  3: "Master",
  4: "PhD",
};

// Private inputs held by the student / university — NEVER sent to chain raw
export interface CredentialPreimage {
  studentId: string;       // opaque identifier, e.g. SHA-256 of national ID
  degreeCode: string;      // e.g. "BSCS2024"
  graduationYear: number;  // e.g. 2024
  institution: string;     // 4-char code, e.g. "MAKU"
  degreeLevel: DegreeLevel;
  salt: string;            // 64-char hex random
}

// What the API stores in its (off-chain) registry after issuance
export interface IssuedRecord {
  commitment: string;           // 0x-prefixed hex of the on-chain commitment
  institution: string;
  degreeLevel: DegreeLevel;
  graduationYear: number;
  issuedAt: string;             // ISO timestamp
  revoked: boolean;
  // studentId and salt are intentionally OMITTED from the store
}

export interface IssueRequest {
  preimage: CredentialPreimage;
}

export interface IssueResponse {
  ok: true;
  commitment: string;
  txHash: string;
}

export interface VerifyRequest {
  commitment: string;       // The student presents their commitment
  proofPackage: string;     // Serialised ZK proof blob (base64)
  requiredInstitution: string;
  minDegreeLevel: DegreeLevel;
}

export interface VerifyResponse {
  ok: boolean;
  verified: boolean;
  message: string;
}
