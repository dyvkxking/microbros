import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "./auth"

export default auth.middleware({
  loginUrl: "/login",
})

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/conversations/:path*",
    "/customers/:path*",
    "/orders/:path*",
    "/settings/:path*",
    "/bulk-message/:path*",
    "/ai-insights/:path*",
    "/add-customer/:path*",
    "/add-order/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*|/$|/about|/pricing|/how-it-works|/product|/solutions|/use-cases$).*)",
  ],
}