import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";

export const authOptions = {
  // Configure one or more authentication providers
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        };
      },
    }),
  ],
  callbacks: {
    //this callback is called whenever a user signs in, it receives the user object and the token object as parameters. We can use this callback to persist the access token to the token object, which will be available in the session callback.
    async jwt({ token, user }) {
      // Persist the OAuth access_token to the token right after signin
      if (user) {
        const dbUser = await prisma.user.findUnique({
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

        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.image = dbUser.image;
          token.role = dbUser.role;
        } else {
          const newUser = await prisma.user.create({
            data: {
              id: user.id,
              email: user.email,

              name: user.name,
              image: user.image,
              role: "USER",
            },
          });
          token.id = newUser.id;
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like an access_token from a provider.
      if (token && session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.image = token.image;
        session.user.role = token.role;
      }

      return session;
    },
    redirect() {
      return "/dashboard";
    },
  },
};

export const getAuthsession = () => getServerSession(authOptions);
