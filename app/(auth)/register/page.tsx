"use client";
import { useState } from "react";
import { authClient } from "@/auth/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Step = 1 | 2 | 3 | 4;

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState({
    namaLengkap: "",
    namaBisnis: "",
    email: "",
    password: "",
    phoneNumberId: "",
    waBusinessAcct: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        businessName: form.namaBisnis,
        name: form.namaLengkap,
        email: form.email,
        password: form.password,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Pendaftaran gagal. Silakan coba lagi.");
      return;
    }
    setStep(2);
  }

  async function handleWhatsAppConnect(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/webhook/wa/connect", {
      method: "POST",
      body: JSON.stringify({
        phoneNumberId: form.phoneNumberId,
        waBusinessAcct: form.waBusinessAcct,
        accessToken: "pending",
      }),
    });
    setLoading(false);
    if (res.ok) setStep(3);
    else setError("Koneksi WhatsApp gagal. Silakan coba lagi.");
  }

  return (
    <div style={styles.root}>
      {/* Sticky Nav */}
      <nav style={styles.nav}>
        <Link href="/" style={styles.logo}>
          BalasBro<span style={styles.logoAi}>.ai</span>
        </Link>
        <Link href="/login" style={styles.navLink}>
          Masuk
        </Link>
      </nav>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.card}>
          <p style={styles.cardLabel}>BalasBro.ai</p>
          <h2 style={styles.h2}>
            Mulai <em style={styles.h2Em}>Otomatisasi</em><br />Bisnis Anda.
          </h2>
          <p style={styles.subtitle}>
            Langkah pertama menuju efisiensi operasional yang cerdas.
          </p>

          {/* Step 1: Register */}
          {step === 1 && (
            <form onSubmit={handleRegister} style={styles.form}>
              <div style={styles.formGroup}>
                <label htmlFor="nama_lengkap" style={styles.label}>Nama Lengkap</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>person</span>
                  <input
                    id="nama_lengkap"
                    type="text"
                    placeholder="Nama Anda"
                    value={form.namaLengkap}
                    onChange={e => setForm({ ...form, namaLengkap: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="nama_bisnis" style={styles.label}>Nama Bisnis</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>store</span>
                  <input
                    id="nama_bisnis"
                    type="text"
                    placeholder="Nama toko atau perusahaan"
                    value={form.namaBisnis}
                    onChange={e => setForm({ ...form, namaBisnis: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="reg-email" style={styles.label}>Email</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>mail</span>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="nama@bisnis.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="reg-password" style={styles.label}>Kata Sandi</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>lock</span>
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 karakter"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={8}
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
              {error && <p style={styles.error}>{error}</p>}
              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? "Membuat Akun..." : "Daftar"}
              </button>
            </form>
          )}

          {/* Step 2: WhatsApp Connect */}
          {step === 2 && (
            <form onSubmit={handleWhatsAppConnect} style={styles.form}>
              <div style={styles.formGroup}>
                <label htmlFor="phoneNumberId" style={styles.label}>WhatsApp Phone Number ID</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>phone</span>
                  <input
                    id="phoneNumberId"
                    type="text"
                    placeholder="Phone Number ID dari Meta Business"
                    value={form.phoneNumberId}
                    onChange={e => setForm({ ...form, phoneNumberId: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label htmlFor="waBusinessAcct" style={styles.label}>WhatsApp Business Account ID</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>business</span>
                  <input
                    id="waBusinessAcct"
                    type="text"
                    placeholder="WABA ID dari Meta Business"
                    value={form.waBusinessAcct}
                    onChange={e => setForm({ ...form, waBusinessAcct: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>
              {error && <p style={styles.error}>{error}</p>}
              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? "Menghubungkan..." : "Hubungkan WhatsApp"}
              </button>
              <button
                type="button"
                style={styles.skipBtn}
                onClick={() => setStep(3)}
              >
                Lewati untuk Sekarang
              </button>
            </form>
          )}

          {/* Step 3: Team */}
          {step === 3 && (
            <div style={styles.form}>
              <p style={styles.stepText}>
                Undang tim Anda untuk mengelola WhatsApp bisnis bersama.
              </p>
              <button
                type="button"
                style={styles.submitBtn}
                onClick={() => setStep(4)}
              >
                Lewati untuk Sekarang
              </button>
              <button
                type="button"
                style={styles.skipBtn}
                onClick={() => setStep(4)}
              >
                Lanjut
              </button>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div style={styles.form}>
              <div style={styles.doneMsg}>
                <span style={styles.doneIcon}>check_circle</span>
                <h3 style={styles.doneTitle}>Akun Anda Siap!</h3>
                <p style={styles.doneSub}>
                  Ruang kerja BalasBro.ai Anda sudah aktif. Selamat automate bisnis Anda!
                </p>
              </div>
              <button
                type="button"
                style={styles.submitBtn}
                onClick={() => router.push("/login")}
              >
                Masuk ke BalasBro.ai
              </button>
            </div>
          )}

          {step === 1 && (
            <>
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
                Sudah punya akun?{" "}
                <Link href="/login" style={styles.footerLink}>Masuk</Link>
              </p>
            </>
          )}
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
  skipBtn: {
    width: "100%",
    padding: "14px",
    background: "#fff",
    color: "#555",
    border: "1.5px solid #e0ddd8",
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
  stepText: {
    fontSize: "15px",
    color: "#777",
    lineHeight: 1.6,
    textAlign: "center",
  },
  doneMsg: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    padding: "20px 0",
  },
  doneIcon: {
    fontSize: "48px",
    color: "#3a7a55",
    fontFamily: "Material Icons",
  },
  doneTitle: {
    fontFamily: "var(--font-instrument-serif), 'Instrument Serif', serif",
    fontSize: "24px",
    fontWeight: 400,
    color: "#111",
    letterSpacing: "-0.02em",
  },
  doneSub: {
    fontSize: "14px",
    color: "#777",
    lineHeight: 1.6,
    textAlign: "center",
  },
};