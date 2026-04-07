import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase-proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/teacher/:path*",
    "/login",
    "/api/sessions/:path*",
    "/api/results/:path*"
  ],
};
