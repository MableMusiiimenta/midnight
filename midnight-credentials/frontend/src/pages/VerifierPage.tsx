import { useState } from "react";
import { verifyCredential } from "../lib/api";

const INSTITUTIONS = [
  { code: "MAKU", name: "Makerere University" },
  { code: "UBSC", name: "University of Botswana" },
  { code: "UDSM", name: "University of Dar es Salaam" },
  { code: "UNBI", name: "University of Nairobi" },
  { code: "DEMO", name: "Demo University" },
];

const DEGREE_LABELS = ["Certificate", "Diploma", "Bachelor", "Master", "PhD"];

interface VerifyForm {
  commitment: string;
  proofPackage: string;
  requiredInstitution: string;
  minDegreeLevel: number;
}

interface VerifyResult {
  verified: boolean;
  message: string;
}

export default function VerifierPage() {
  const [form, setForm] = useState<VerifyForm>({
    commitment: "",
    proofPackage: "",
    requiredInstitution: "MAKU",
    minDegreeLevel: 2,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set =
    (field: keyof VerifyForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({
        ...f,
        [field]:
          field === "minDegreeLevel" ? Number(e.target.value) : e.target.value,
      }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await verifyCredential(
        form.commitment,
        form.proofPackage,
        form.requiredInstitution,
        form.minDegreeLevel
      );
      setResult(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <h1 className="page-title">Verify Credential</h1>
      <p className="page-sub">
        Employer portal — verify a candidate's academic credential. You'll
        learn only whether the requirement is met; nothing else.
      </p>

      <div className="zk-pill">
        ⬡ Zero personal data is revealed during verification
      </div>

      <div className="card">
        <div className="card-title">Verification Requirements</div>
        <div className="card-subtitle">
          Set what you need to know. The ZK proof will be checked against
          exactly these constraints.
        </div>

        <form onSubmit={submit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 0,
            }}
          >
            <div className="form-group" style={{ marginRight: 12 }}>
              <label>Required Institution</label>
              <select
                value={form.requiredInstitution}
                onChange={set("requiredInstitution")}
              >
                {INSTITUTIONS.map((i) => (
                  <option key={i.code} value={i.code}>
                    {i.name} ({i.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Minimum Degree Level</label>
              <select
                value={form.minDegreeLevel}
                onChange={set("minDegreeLevel")}
              >
                {DEGREE_LABELS.map((l, i) => (
                  <option key={i} value={i}>
                    {l} or higher
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Commitment Hash (from candidate)</label>
            <input
              type="text"
              placeholder="0x..."
              value={form.commitment}
              onChange={set("commitment")}
              required
              style={{ fontFamily: "monospace", fontSize: 13 }}
            />
          </div>

          <div className="form-group">
            <label>ZK Proof Package (from candidate)</label>
            <textarea
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "var(--text)",
                fontSize: 12,
                width: "100%",
                minHeight: 80,
                resize: "vertical",
                fontFamily: "'SF Mono','Fira Code',monospace",
              }}
              placeholder="Base64-encoded proof package"
              value={form.proofPackage}
              onChange={set("proofPackage")}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : null}
            {loading ? "Verifying on Midnight…" : "Verify Credential"}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div
          className={`proof-result ${result.verified ? "verified" : "rejected"}`}
        >
          <div className="proof-icon">{result.verified ? "✅" : "❌"}</div>
          <div>
            <div className="proof-label">
              {result.verified ? "Credential Verified" : "Verification Failed"}
            </div>
            <div className="proof-detail">{result.message}</div>
            {result.verified && (
              <div
                className="proof-detail"
                style={{ marginTop: 8, color: "var(--success)" }}
              >
                The blockchain confirms this credential is authentic, unrevoked,
                and meets your stated requirements.
                <br />
                <strong>No personal data was shared in this process.</strong>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-title">What You Learn vs. What Stays Private</div>
        <table>
          <thead>
            <tr>
              <th>Revealed to Verifier</th>
              <th>Kept Private (ZK-protected)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ color: "var(--success)" }}>
                ✓ Institution code (e.g. MAKU)
              </td>
              <td style={{ color: "var(--muted)" }}>Student full name</td>
            </tr>
            <tr>
              <td style={{ color: "var(--success)" }}>
                ✓ Degree level (≥ Bachelor)
              </td>
              <td style={{ color: "var(--muted)" }}>Student ID number</td>
            </tr>
            <tr>
              <td style={{ color: "var(--success)" }}>
                ✓ Credential is on-chain and unrevoked
              </td>
              <td style={{ color: "var(--muted)" }}>GPA / transcript</td>
            </tr>
            <tr>
              <td></td>
              <td style={{ color: "var(--muted)" }}>Date of birth</td>
            </tr>
            <tr>
              <td></td>
              <td style={{ color: "var(--muted)" }}>Exact graduation date</td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
