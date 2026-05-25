"use client"
import Link from "next/link"

export default function ForgotPasswordPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7f5f2", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "48px 40px", width: "100%", maxWidth: 420, border: "1px solid #e5e2dd", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
        <Link href="/" style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em", color: "#111", textDecoration: "none", display: "block", marginBottom: 32 }}>
          BalasBro<span style={{ color: "#25D366" }}>.ai</span>
        </Link>

        <h1 style={{ fontFamily: "var(--font-instrument-serif, serif)", fontSize: 28, fontWeight: 400, marginBottom: 8, letterSpacing: "-0.02em" }}>
          Lupa Password?
        </h1>
        <p style={{ fontSize: 14, color: "#666", marginBottom: 32, lineHeight: 1.6 }}>
          Masukkan email Anda dan kami akan mengirimkan link untuk reset password.
        </p>

        <form onSubmit={(e) => e.preventDefault()} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#111", marginBottom: 8 }}>Email</label>
            <input
              type="email"
              placeholder="nama@email.com"
              required
              style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e2dd", fontSize: 14, outline: "none", transition: "border-color 0.2s", boxSizing: "border-box" }}
            />
          </div>
          <button type="submit" style={{ background: "#111", color: "#fff", fontSize: 14, fontWeight: 600, padding: "12px 24px", borderRadius: 10, border: "none", cursor: "pointer", marginTop: 8 }}>
            Kirim Link Reset
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Link href="/login" style={{ fontSize: 13, color: "#666", textDecoration: "none" }}>
            ← Kembali ke login
          </Link>
        </div>
      </div>
    </div>
  )
}