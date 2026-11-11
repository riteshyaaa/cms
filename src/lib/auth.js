import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "./prisma";
import { verifyPassword } from "./password";
import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    // Called whenever a user signs in, it receives the user object and the token object.
    // We use it to persist the user's role/id to the token, which the session callback exposes.
    async jwt({ token, user }) {
      // Persist user properties to the token right after signin
      if (user) {
        let dbUser = await prisma.user.findUnique({
          where: {
            email: user.email,
          },
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            image: true,
            role: true,
          },
        });

        // Bootstrap: promote the configured FIRST_ADMIN_EMAIL to ADMIN on sign-in
        if (
          dbUser &&
          process.env.FIRST_ADMIN_EMAIL &&
          dbUser.email?.toLowerCase() === process.env.FIRST_ADMIN_EMAIL.toLowerCase().trim() &&
          dbUser.role !== "ADMIN"
        ) {
          dbUser = await prisma.user.update({
            where: { email: dbUser.email },
            data: { role: "ADMIN" },
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              image: true,
              role: true,
            },
          });
        }

        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.image = dbUser.image;
          token.role = dbUser.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like the user's role and id.
      if (token && session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.image = token.image;
        session.user.role = token.role;
      }

      return session;
    },
    redirect({ url, baseUrl }) {
      // Honors same-origin and relative URLs (e.g. signOut callbackUrl);
      // anything else falls back to the dashboard.
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      try {
        const target = new URL(url);
        if (target.origin === baseUrl) {
          return url;
        }
      } catch {
        // fall through to default
      }
      return `${baseUrl}/dashboard`;
    },
  },
});
