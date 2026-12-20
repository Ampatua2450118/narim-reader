import { createServerClient, type CookieOptions } from "@supabase/ssr";import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/home", "/browse", "/library", "/updates", "/history", "/settings", "/manga", "/reader"];
const AUTH_PAGES = ["/login", "/register", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list: { name: string; value: string; options: CookieOptions }[]) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  // getUser() verifies the JWT with Supabase; never trust getSession() on the server.
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const redirect = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to; url.search = "";
    return NextResponse.redirect(url);
  };
  if (!user && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) return redirect("/login");
  if (user && AUTH_PAGES.includes(path)) return redirect("/home");
  return response;
}
