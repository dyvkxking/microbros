"use client";
import { useState } from "react";
import { authClient } from "@/auth/client"
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await authClient.signIn.email({
      email,
      password,
    })
    setLoading(false)
    if (result.error) {
      setError("Email atau kata sandi tidak valid.");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div style={styles.root}>
      {/* Sticky Nav */}
      <nav style={styles.nav}>
        <Link href="/" style={styles.logo}>
          BalasBro<span style={styles.logoAi}>.ai</span>
        </Link>
        <Link href="/register" style={styles.navLink}>
          Daftar
        </Link>
      </nav>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.card}>
          <p style={styles.cardLabel}>BalasBro.ai</p>
          <h2 style={styles.h2}>
            Selamat Datang<br /><em style={styles.h2Em}>Kembali.</em>
          </h2>
          <p style={styles.subtitle}>
            Masuk ke akun Anda untuk melanjutkan otomatisasi bisnis Anda.
          </p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Email */}
            <div style={styles.formGroup}>
              <label htmlFor="email" style={styles.label}>Email</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>mail</span>
                <input
                  id="email"
                  type="email"
                  placeholder="nama@bisnis.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            {/* Password */}
            <div style={styles.formGroup}>
              <div style={styles.labelRow}>
                <label htmlFor="password" style={styles.label}>Kata Sandi</label>
                <span style={styles.formLink}>Lupa Kata Sandi?</span>
              </div>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>lock</span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{ ...styles.input, paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.togglePw}
                >
                  {showPassword ? "visibility_off" : "visibility"}
                </button>
              </div>
            </div>

            {/* Remember */}
            <div style={styles.rememberRow}>
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                style={styles.checkbox}
              />
              <label htmlFor="remember" style={styles.rememberLabel}>
                Ingat saya di perangkat ini
              </label>
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? "Masuk..." : "Masuk"}
            </button>
          </form>

          <div style={styles.divider}>
            <span>atau lanjut dengan</span>
          </div>

          <button style={styles.googleBtn} onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.259c-.806.54-1.837.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
              <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
            </svg>
            Lanjutkan dengan Google
          </button>

          <p style={styles.footerNote}>
            Belum punya akun?{" "}
            <Link href="/register" style={styles.footerLink}>Daftar Sekarang</Link>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerBrand}>BalasBro<span style={styles.logoAi}>.ai</span></div>
        <p style={styles.footerSub}>Intelligent Efficiency for Business. © 2026</p>
      </footer>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: "100vh",
    background: "#f7f5f2",
    fontFamily: "var(--font-inter), 'Inter', sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 56px",
    height: "68px",
    background: "rgba(247,245,242,0.9)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid #e5e2dd",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontSize: "17px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: "#111",
    textDecoration: "none",
  },
  logoAi: {
    color: "#25D366",
  },
  navLink: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#111",
    textDecoration: "none",
    padding: "8px 20px",
    borderRadius: "8px",
    border: "1.5px solid #ccc",
    transition: "all 0.15s",
  },
  main: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "64px 24px",
  },
  card: {
    background: "#fff",
    width: "100%",
    maxWidth: "460px",
    borderRadius: "20px",
    border: "1px solid #e5e2dd",
    boxShadow: "0 4px 40px rgba(0,0,0,0.07)",
    padding: "48px 44px",
    animation: "authCardIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
  },
  cardLabel: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    color: "#888",
    textTransform: "uppercase",
    marginBottom: "16px",
  },
  h2: {
    fontFamily: "var(--font-instrument-serif), 'Instrument Serif', serif",
    fontSize: "32px",
    fontWeight: 400,
    color: "#111",
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    marginBottom: "10px",
  },
  h2Em: {
    fontStyle: "italic",
    color: "#3a7a55",
  },
  subtitle: {
    fontSize: "15px",
    color: "#777",
    lineHeight: 1.6,
    marginBottom: "36px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#333",
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formLink: {
    fontSize: "12px",
    color: "#3a7a55",
    fontWeight: 600,
    cursor: "pointer",
  },
  inputWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#aaa",
    fontSize: "18px",
    pointerEvents: "none",
    fontFamily: "Material Icons",
  },
  input: {
    width: "100%",
    padding: "13px 16px 13px 44px",
    background: "#f7f5f2",
    border: "1.5px solid #e0ddd8",
    borderRadius: "10px",
    fontSize: "15px",
    color: "#111",
    transition: "all 0.15s",
    outline: "none",
    fontFamily: "var(--font-inter), 'Inter', sans-serif",
    boxSizing: "border-box",
  },
  togglePw: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#aaa",
    fontSize: "18px",
    fontFamily: "Material Icons",
    display: "flex",
    padding: "4px",
  },
  rememberRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  checkbox: {
    width: "16px",
    height: "16px",
    accentColor: "#3a7a55",
    cursor: "pointer",
  },
  rememberLabel: {
    fontSize: "14px",
    color: "#666",
    cursor: "pointer",
  },
  error: {
    fontSize: "13px",
    color: "#ba1a1a",
    fontWeight: 500,
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s",
    fontFamily: "var(--font-inter), 'Inter', sans-serif",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: "8px 0",
  },
  googleBtn: {
    width: "100%",
    padding: "13px",
    background: "#fff",
    color: "#333",
    border: "1.5px solid #e0ddd8",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    transition: "all 0.15s",
    fontFamily: "var(--font-inter), 'Inter', sans-serif",
  },
  footerNote: {
    fontSize: "14px",
    color: "#888",
    textAlign: "center",
    marginTop: "24px",
  },
  footerLink: {
    color: "#3a7a55",
    fontWeight: 700,
    textDecoration: "none",
  },
  footer: {
    textAlign: "center",
    padding: "40px",
    borderTop: "1px solid #e5e2dd",
  },
  footerBrand: {
    fontSize: "15px",
    fontWeight: 800,
    color: "#111",
    marginBottom: "6px",
  },
  footerSub: {
    fontSize: "13px",
    color: "#aaa",
  },
};