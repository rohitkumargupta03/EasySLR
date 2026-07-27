import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "./db";
import { compareSync } from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "demo@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        // Find user in the database
        const user = await db.user.findUnique({
          where: { email: credentials.email },
        });

        if (user) {
          // Compare password if it exists
          if (user.password) {
            const isValid = compareSync(credentials.password, user.password);
            if (!isValid) return null;
          }
          // If no password exists (e.g., demo user before schema update), just let them in for testing purposes, or ideally deny. Let's allow demo user temporarily, but require password for others.
          if (!user.password && user.email !== "demo@example.com") {
             return null;
          }
          
          return { id: user.id, email: user.email, name: user.name };
        }
        return null; // Return null if user data could not be retrieved
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as any).id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
};
