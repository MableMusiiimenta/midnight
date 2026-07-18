import { useState } from "react";
import { issueCredential, type PreimagePayload } from "../lib/api";

const DEGREE_LABELS = ["Certificate", "Diploma", "Bachelor", "Master", "PhD"];

const INSTITUTIONS = [
  { code: "MAKU", name: "Makerere University" },
  { code: "UBSC", name: "University of Botswana" },
  { code: "UDSM", name: "University of Dar es Salaam" },
  { code: "UNBI", name: "University of Nairobi" },
  { code: "DEMO", name: "Demo University" },
];

interface Result {
  commitment: string;
  txHash: string;
  preimage: PreimagePayload;
}

export default function IssuerPage() {
  const [form, setForm] = useState<PreimagePayload>({
    studentId: "",
    degreeCode: "",
    graduationYear: new Date().getFullYear(),
    institution: "MAKU",
    degreeLevel: 2,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const set = (field: keyof PreimagePayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({
        ...f,
        [field]:
          field === "degreeLevel" || field === "graduationYear"
            ? Number(e.target.value)
            : e.target.value,
      }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await issueCredential(form);
      setResult({ ...res, preimage: form });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <main className="page">
      <h1 className="page-title">Issue Credential</h1>
      <p className="page-sub">
        Registrar portal — issue a tamper-proof diploma commitment on Midnight.
        Raw student data never leaves this page.
      </p>

      <div className="zk-pill">
        ⬡ Only the SHA-256 commitment hash is published to the blockchain
      </div>

      <div className="card">
        <div className="card-title">Student Credential Details</div>
        <div className="card-subtitle">
          All fields are private witnesses. They will be hashed locally before
          any on-chain interaction.
        </div>

        <form onSubmit={submit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
            <div className="form-group" style={{ gridColumn: "1/2", marginRight: 12 }}>
              <label>Student ID / National ID</label>
              <input
                type="text"
                placeholder="e.g. 20230001 (will be hashed)"
                value={form.studentId}
                onChange={set("studentId")}
                required
              />
            </div>
            <div className="form-group" style={{ gridColumn: "2/3" }}>
              <label>Degree Code</label>
              <input
                type="text"
                placeholder="e.g. BSCS2024"
                value={form.degreeCode}
                onChange={set("degreeCode")}
                required
                maxLength={8}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 0 }}>
            <div className="form-group" style={{ marginRight: 12 }}>
              <label>Institution</label>
              <select value={form.institution} onChange={set("institution")}>
                {INSTITUTIONS.map((i) => (
                  <option key={i.code} value={i.code}>
                    {i.name} ({i.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginRight: 12 }}>
              <label>Graduation Year</label>
              <input
                type="number"
                min={2000}
                max={2040}
                value={form.graduationYear}
                onChange={set("graduationYear")}
                required
              />
            </div>
            <div className="form-group">
              <label>Degree Level</label>
              <select
                value={form.degreeLevel}
                onChange={set("degreeLevel")}
              >
                {DEGREE_LABELS.map((l, i) => (
                  <option key={i} value={i}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? <span className="spinner" /> : null}
            {loading ? "Committing to Midnight…" : "Issue Credential"}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="card">
          <div className="card-title" style={{ color: "var(--success)" }}>
            ✓ Credential Issued Successfully
          </div>
          <div className="card-subtitle">
            Share the commitment hash and proof kit with the student securely
            (e.g. encrypted email). Never share via public channels.
          </div>

          <div className="form-group">
            <label>On-Chain Commitment Hash (public — safe to share)</label>
            <div
              className="hash"
              onClick={() => copy(result.commitment, "commitment")}
              title="Click to copy"
            >
              {copied === "commitment" ? "Copied!" : result.commitment}
            </div>
          </div>

          <div className="form-group">
            <label>Transaction Hash</label>
            <div
              className="hash"
              onClick={() => copy(result.txHash, "txHash")}
              title="Click to copy"
            >
              {copied === "txHash" ? "Copied!" : result.txHash}
            </div>
          </div>

          <div className="alert alert-info" style={{ marginTop: 12 }}>
            <strong>Proof Kit (send to student privately):</strong>
            <div
              className="hash"
              style={{ marginTop: 8 }}
              onClick={() =>
                copy(
                  JSON.stringify({
                    commitment: result.commitment,
                    preimage: result.preimage,
                  }),
                  "kit"
                )
              }
              title="Click to copy proof kit"
            >
              {copied === "kit"
                ? "Copied!"
                : JSON.stringify({
                    commitment: result.commitment,
                    preimage: {
                      ...result.preimage,
                      studentId: "**HASHED ON CHAIN**",
                    },
                  })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
