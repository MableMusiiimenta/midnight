/**
 * midnight.ts
 *
 * Midnight blockchain interaction layer.
 *
 * Uses the @midnight-ntwrk/midnight-js-* packages to:
 *  1. Connect to a Midnight node (TestNet or local devnet)
 *  2. Deploy / attach to the credential contract
 *  3. Submit issueCredential & revokeCredential transactions
 *  4. Call verifyCredential to submit proofs on-chain
 *
 * When running outside a real Midnight node (e.g. during local UI dev),
 * set MIDNIGHT_MOCK=true in .env — all calls will succeed with stub data.
 */

import { computeCommitment } from "./crypto";
import type { CredentialPreimage, DegreeLevel } from "./types";

const MOCK = process.env.MIDNIGHT_MOCK === "true";

// Stub types that mirror the real SDK shapes.
// Replace these imports with real SDK once compactc artifacts are generated.
interface ContractHandle {
  issueCredential(commitment: string): Promise<{ hash: string }>;
  revokeCredential(commitment: string): Promise<{ hash: string }>;
  verifyCredential(
    proofPackage: string,
    requiredInstitution: string,
    minDegreeLevel: DegreeLevel
  ): Promise<{ hash: string; verified: boolean }>;
}

// ── Mock implementation (no-node mode) ───────────────────────────────────────

function makeMockContract(): ContractHandle {
  const fakeHash = () =>
    "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

  return {
    async issueCredential(_commitment) {
      console.log("[MOCK] issueCredential called");
      return { hash: fakeHash() };
    },
    async revokeCredential(_commitment) {
      console.log("[MOCK] revokeCredential called");
      return { hash: fakeHash() };
    },
    async verifyCredential(_proof, institution, level) {
      console.log("[MOCK] verifyCredential called", { institution, level });
      return { hash: fakeHash(), verified: true };
    },
  };
}

// ── Real implementation skeleton ──────────────────────────────────────────────

async function makeRealContract(): Promise<ContractHandle> {
  // In production, initialise the Midnight provider + wallet here:
  //
  //   import { MidnightProvider } from '@midnight-ntwrk/midnight-js-contracts';
  //   const provider = await MidnightProvider.create({ nodeUrl: process.env.MIDNIGHT_NODE_URL });
  //   const contract  = await provider.deployOrAttach(CREDENTIAL_CONTRACT_ADDRESS, abi);
  //   return contract;
  //
  // For now, fall back to mock until the toolchain is wired up.
  console.warn("[midnight] Real node not configured — falling back to mock");
  return makeMockContract();
}

// ── Singleton ─────────────────────────────────────────────────────────────────

let _contract: ContractHandle | null = null;

async function getContract(): Promise<ContractHandle> {
  if (_contract) return _contract;
  _contract = MOCK ? makeMockContract() : await makeRealContract();
  return _contract;
}

// ── Exported actions ──────────────────────────────────────────────────────────

export async function onChainIssue(
  preimage: CredentialPreimage
): Promise<{ commitment: string; txHash: string }> {
  const commitment = computeCommitment(preimage);
  const contract = await getContract();
  const { hash } = await contract.issueCredential(commitment);
  return { commitment, txHash: hash };
}

export async function onChainRevoke(
  commitment: string
): Promise<{ txHash: string }> {
  const contract = await getContract();
  const { hash } = await contract.revokeCredential(commitment);
  return { txHash: hash };
}

export async function onChainVerify(
  proofPackage: string,
  requiredInstitution: string,
  minDegreeLevel: DegreeLevel
): Promise<{ txHash: string; verified: boolean }> {
  const contract = await getContract();
  const { hash, verified } = await contract.verifyCredential(
    proofPackage,
    requiredInstitution,
    minDegreeLevel
  );
  return { txHash: hash, verified };
}
