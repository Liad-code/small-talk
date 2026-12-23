import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { db } from '@/lib/db'
import { isAdminEmail } from '@/lib/adminEmails'

/**
 * One account, a few devices: each sign-in makes a session; beyond MAX_DEVICES the sessions used
 * longest ago are signed out (so an account passed around keeps throwing people out). Admins are exempt.
 */
export const MAX_DEVICES = Math.max(1, Number(process.env.MAX_DEVICES) || 3)
const baseAdapter = PrismaAdapter(db)
export const adapter: typeof baseAdapter = {
  ...baseAdapter,
  async createSession(data) {
    const session = await baseAdapter.createSession!(data)
    try {
      const user = await db.user.findUnique({ where: { id: data.userId }, select: { role: true, email: true } })
      if (user && user.role !== 'ADMIN' && !isAdminEmail(user.email)) {
        // `expires` moves forward whenever a session is used, so the smallest = used longest ago
        const keep = await db.session.findMany({ where: { userId: data.userId }, orderBy: { expires: 'desc' }, take: MAX_DEVICES, select: { id: true } })
        await db.session.deleteMany({ where: { userId: data.userId, id: { notIn: keep.map(k => k.id) } } })
      }
    } catch { /* never block a sign-in over this */ }
    return session
  },
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  session: { strategy: 'database' },
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: false,
    }),
  ],
  events: {
    // Accounts listed in ADMIN_EMAILS (server env) become admins on sign-in.
    async signIn({ user }) {
      if (user?.id && isAdminEmail(user.email) && (user as { role?: string }).role !== 'ADMIN') {
        await db.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } }).catch(() => {})
      }
    },
  },
  callbacks: {
    session({ session, user }) {
      // Expose id + role to the app (used for /admin gating and tenant scoping)
      session.user.id = user.id
      session.user.role = (user as { role?: 'PARENT' | 'ADMIN' }).role ?? 'PARENT'
      return session
    },
  },
  pages: {
    // default Auth.js pages for now; custom Hebrew sign-in page comes in Phase 6
  },
})
