import CredentialsProvider from 'next-auth/providers/credentials';
import { getServerSession } from 'next-auth/next';
import { dbConnect } from 'utils/mongoose';
import User from 'models/User';

export const authOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'tu@email.com' },
        password: { label: 'Contraseña', type: 'password' }
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim();
        if (!email || !credentials?.password) return null;

        await dbConnect();
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.checkPassword(credentials.password))) return null;

        return {
          id: user._id.toString(),
          name: user.username,
          email: user.email,
          role: user.role
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // `user` is only present right after sign-in.
      if (user) {
        token.userId = user.id;
        token.role = user.role;
      }
      // Sessions created before userId was stored in the token: look it up once.
      if (!token.userId && token.email) {
        await dbConnect();
        const existing = await User.findOne({ email: token.email }).lean();
        if (existing) {
          token.userId = existing._id.toString();
          token.role = existing.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.userId = token.userId;
      session.user.role = token.role;
      return session;
    }
  }
};

export function getSession(req, res) {
  return getServerSession(req, res, authOptions);
}

// Use at the top of an API handler:
//   const session = await requireAuth(req, res, { admin: true });
//   if (!session) return;
// Sends 401/403 itself and returns null when the request is not allowed.
export async function requireAuth(req, res, { admin = false } = {}) {
  const session = await getSession(req, res);
  if (!session?.user?.userId) {
    res.status(401).json({ error: 'Debes iniciar sesión' });
    return null;
  }
  if (admin && session.user.role !== 'admin') {
    res.status(403).json({ error: 'No tienes permiso para esta acción' });
    return null;
  }
  return session;
}

// Same check for getServerSideProps: returns { session } or { redirect }.
export async function requirePageAuth(ctx, { admin = false } = {}) {
  const session = await getSession(ctx.req, ctx.res);
  if (!session?.user?.userId) {
    const callbackUrl = encodeURIComponent(ctx.resolvedUrl || '/');
    return { redirect: { destination: `/login?callbackUrl=${callbackUrl}`, permanent: false } };
  }
  if (admin && session.user.role !== 'admin') {
    return { redirect: { destination: '/catalogo', permanent: false } };
  }
  return { session };
}
