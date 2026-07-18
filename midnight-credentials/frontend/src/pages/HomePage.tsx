import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="page">
      <div className="hero">
        <div className="zk-pill">
          ⬡ Powered by Zero-Knowledge Proofs on Midnight
        </div>
        <h1 className="hero-title">
          Academic Credentials,<br />
          <span className="gradient">Without the Privacy Cost</span>
        </h1>
        <p className="hero-sub">
          Universities issue tamper-proof diplomas on Midnight. Students prove
          they graduated to employers — without revealing their name, student
          ID, GPA, or any other personal data.
        </p>
        <div className="hero-actions">
          <Link to="/issue" className="btn btn-primary">
            Issue a Credential
          </Link>
          <Link to="/verify" className="btn btn-secondary">
            Verify a Credential
          </Link>
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon">🔐</div>
          <div className="feature-title">Zero-Knowledge Proofs</div>
          <div className="feature-desc">
            Students prove degree ownership without revealing any personally
            identifiable information. The math guarantees it.
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⛓️</div>
          <div className="feature-title">Immutable on Midnight</div>
          <div className="feature-desc">
            Credential commitments live on the Midnight blockchain — they
            cannot be forged, altered, or removed without the issuer's key.
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🏛️</div>
          <div className="feature-title">University-Issued</div>
          <div className="feature-desc">
            Only registered institutions can issue credentials. The trust chain
            mirrors real-world accreditation.
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-icon">✅</div>
          <div className="feature-title">Instant Verification</div>
          <div className="feature-desc">
            Employers verify in seconds. No calls to registrars, no PDF
            forgery risks, no sharing of sensitive data.
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="card" style={{ marginTop: 40 }}>
        <div className="card-title">How It Works</div>
        <div className="card-subtitle">
          A three-party protocol: University → Student → Employer
        </div>
        <div className="steps">
          <div className="step">
            <div className="step-num">1</div>
            <div className="step-body">
              <div className="step-title">University issues on-chain</div>
              <div className="step-desc">
                The registrar calls <code>issueCredential</code> with a hash
                commitment of the student's data. No raw data touches the
                blockchain.
              </div>
            </div>
          </div>
          <div className="step">
            <div className="step-num">2</div>
            <div className="step-body">
              <div className="step-title">Student receives their proof kit</div>
              <div className="step-desc">
                The student receives their private preimage (studentId, salt,
                degreeCode) from the university — stored locally, never shared.
              </div>
            </div>
          </div>
          <div className="step">
            <div className="step-num">3</div>
            <div className="step-body">
              <div className="step-title">Student generates a ZK proof</div>
              <div className="step-desc">
                Using the Midnight WASM prover, the student generates a proof
                that their commitment exists on-chain and meets the employer's
                requirements (institution + degree level).
              </div>
            </div>
          </div>
          <div className="step">
            <div className="step-num">4</div>
            <div className="step-body">
              <div className="step-title">Employer verifies — learns only what they need</div>
              <div className="step-desc">
                The employer calls <code>verifyCredential</code> with the proof
                package. The result: ✓ or ✗. Nothing more. A nullifier
                prevents the same proof from being replayed.
              </div>
            </div>
          </div>
        </div>
      </div>

    </main>
  );
}
