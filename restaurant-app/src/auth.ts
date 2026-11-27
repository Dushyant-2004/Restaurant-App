import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import Credentials from "next-auth/providers/credentials";
export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || "admin@emberandsaffron.com";
export const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD || "EmberAdmin2026!";


export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "Admin login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (
          credentials?.email !== ADMIN_EMAIL ||
          credentials?.password !== ADMIN_PASSWORD
        ) {
          return null;
        }

        return {
          id: "admin",
          name: "Ember & Saffron Admin",
          email: ADMIN_EMAIL,
        };
      },
    }),
  ],
});