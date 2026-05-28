import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email as string))
          .limit(1);

        if (!user || !user.password) return null;

        const ok = await bcrypt.compare(
          credentials.password as string,
          user.password
        );
        if (!ok) return null;

        return { id: user.id, email: user.email, name: user.name, image: user.image, role: user.role };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/login" },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "user";
        token.picture = user.image ?? null;
        token.name = user.name ?? null;
      }
      if (trigger === "update" && session?.user) {
        if (session.user.image !== undefined) token.picture = session.user.image;
        if (session.user.name !== undefined) token.name = session.user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.id && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role ?? "user";

        const [dbUser] = await db
          .select({ name: users.name, image: users.image })
          .from(users)
          .where(eq(users.id, token.id as string))
          .limit(1);

        session.user.name = dbUser?.name ?? (token.name as string) ?? null;
        session.user.image = dbUser?.image ?? (token.picture as string | null) ?? null;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET ?? "neo-gallery-secret",
});
