import type { NextAuthConfig } from "next-auth";

// Edge-safe config (no DB / bcrypt imports) - used by middleware.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const user = auth?.user as any;
      if (pathname.startsWith("/admin")) return user?.role === "admin";
      if (pathname.startsWith("/account") || pathname.startsWith("/checkout")) return !!user;
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
      }
      return token;
    },
    session({ session, token }) {
      (session.user as any).id = token.id;
      (session.user as any).role = token.role;
      return session;
    },
  },
} satisfies NextAuthConfig;
