import { redirect } from "next/navigation"
import { auth } from "../auth"

export default async function RootPage() {
  const session = await auth.getSession()
  if (session) {
    redirect("/dashboard")
  }
  redirect("/")
}