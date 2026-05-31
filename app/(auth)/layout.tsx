import { AuthNavBar } from "@/components/landing/auth-nav-bar";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthNavBar />
      <main>{children}</main>
    </>
  );
}