import { MFASetupCard } from "@/components/settings/mfa-setup-card"
import { getSession } from "@/auth"

export default async function SecurityPage() {
  const session = await getSession()
  const userId = (session as { user?: { id?: string } } | null)?.user?.id ?? ""
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#f0ede8]">
          <div className="text-sm font-bold text-[#111]">Keamanan</div>
        </div>
        <div className="p-5">
          <MFASetupCard userId={userId} />
        </div>
      </div>
    </div>
  )
}