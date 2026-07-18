/**
 * api.ts — thin wrapper over the backend REST API
 */

const BASE = (import.meta.env.VITE_API_URL ?? "") + "/api/credentials";

export interface PreimagePayload {
  studentId: string;
  degreeCode: string;
  graduationYear: number;
  institution: string;
  degreeLevel: 0 | 1 | 2 | 3 | 4;
  salt?: string;
}

export interface IssueResult {
  commitment: string;
  txHash: string;
}

export interface VerifyResult {
  verified: boolean;
  message: string;
}

export interface RegistryRecord {
  commitment: string;
  institution: string;
  degreeLevel: number;
  graduationYear: number;
  issuedAt: string;
  revoked: boolean;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error ?? "Unknown error");
  return data as T;
}

export async function issueCredential(
  preimage: PreimagePayload
): Promise<IssueResult> {
  const data = await post<IssueResult & { ok: true }>("/issue", { preimage });
  return { commitment: data.commitment, txHash: data.txHash };
}

export async function verifyCredential(
  commitment: string,
  proofPackage: string,
  requiredInstitution: string,
  minDegreeLevel: number
): Promise<VerifyResult> {
  const data = await post<VerifyResult & { ok: true }>("/verify", {
    commitment,
    proofPackage,
    requiredInstitution,
    minDegreeLevel,
  });
  return { verified: data.verified, message: data.message };
}

export async function fetchRegistry(): Promise<RegistryRecord[]> {
  const res = await fetch(BASE);
  const data = await res.json();
  return data.records as RegistryRecord[];
}

export async function revokeCredential(commitment: string): Promise<void> {
  const res = await fetch(`${BASE}/${encodeURIComponent(commitment)}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error ?? "Revoke failed");
}

/** Generate a mock ZK proof package — in production this comes from the WASM prover */
export function buildMockProof(
  commitment: string,
  institution: string,
  degreeLevel: number
): string {
  const payload = {
    commitment,
    institution,
    degreeLevel,
    timestamp: Date.now(),
    // In a real build: { zkProof: <WASM prover output>, publicInputs: [...] }
  };
  return btoa(JSON.stringify(payload));
}
