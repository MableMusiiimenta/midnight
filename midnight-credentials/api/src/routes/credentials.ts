import { Router, Request, Response } from "express";
import { computeCommitment, generateSalt, hashStudentId } from "../crypto";
import { onChainIssue, onChainRevoke, onChainVerify } from "../midnight";
import { store } from "../store";
import type {
  IssueRequest,
  IssueResponse,
  VerifyRequest,
  VerifyResponse,
  DegreeLevel,
} from "../types";

const router = Router();

// ── POST /api/credentials/issue ───────────────────────────────────────────────
// University calls this to issue a credential.
// Body: { preimage: CredentialPreimage }
// The API hashes the studentId before storing anything.
router.post(
  "/issue",
  async (req: Request<{}, {}, IssueRequest>, res: Response) => {
    const { preimage } = req.body;

    if (
      !preimage?.studentId ||
      !preimage?.degreeCode ||
      !preimage?.institution
    ) {
      return res
        .status(400)
        .json({ ok: false, error: "Missing required preimage fields" });
    }

    try {
      // Hash the raw student ID so it never appears in plaintext
      const safePreimage = {
        ...preimage,
        studentId: hashStudentId(preimage.studentId),
        salt: preimage.salt ?? generateSalt(),
      };

      const { commitment, txHash } = await onChainIssue(safePreimage);

      store.save({
        commitment,
        institution: preimage.institution,
        degreeLevel: preimage.degreeLevel,
        graduationYear: preimage.graduationYear,
        issuedAt: new Date().toISOString(),
        revoked: false,
      });

      const response: IssueResponse = { ok: true, commitment, txHash };
      return res.status(201).json(response);
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }
);

// ── POST /api/credentials/verify ─────────────────────────────────────────────
// Employer calls this with a ZK proof package from the student.
router.post(
  "/verify",
  async (req: Request<{}, {}, VerifyRequest>, res: Response) => {
    const { commitment, proofPackage, requiredInstitution, minDegreeLevel } =
      req.body;

    if (!commitment || !proofPackage || !requiredInstitution) {
      return res
        .status(400)
        .json({ ok: false, error: "Missing required fields" });
    }

    // Quick local check: is this commitment revoked?
    if (store.isRevoked(commitment)) {
      const r: VerifyResponse = {
        ok: true,
        verified: false,
        message: "Credential has been revoked by the issuer",
      };
      return res.json(r);
    }

    try {
      const { verified } = await onChainVerify(
        proofPackage,
        requiredInstitution,
        minDegreeLevel as DegreeLevel
      );

      const r: VerifyResponse = {
        ok: true,
        verified,
        message: verified
          ? `✓ Valid credential from ${requiredInstitution} (level ≥ ${minDegreeLevel})`
          : "✗ Proof verification failed",
      };
      return res.json(r);
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }
);

// ── DELETE /api/credentials/:commitment ───────────────────────────────────────
// Issuer revokes a credential.
router.delete(
  "/:commitment",
  async (req: Request<{ commitment: string }>, res: Response) => {
    const { commitment } = req.params;

    try {
      const { txHash } = await onChainRevoke(commitment);
      store.revoke(commitment);
      return res.json({ ok: true, txHash });
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }
);

// ── GET /api/credentials ──────────────────────────────────────────────────────
// Return all issued records (no private data).
router.get("/", (_req: Request, res: Response) => {
  return res.json({ ok: true, records: store.list() });
});

export default router;
