import { auth } from "@/auth"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handlers = (auth.handler() as any)
export const GET = handlers.GET
export const POST = handlers.POST