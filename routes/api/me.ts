import { defineHandler } from 'void';
import { getUser } from 'void/auth';
import { getUserQuota } from '../../src/lib/projectService';

/**
 * Returns the current signed-in user profile and R2/D1 quota summary.
 * Always returns HTTP 200 with `{ user: null, quota: null }` when signed out
 * so editor apps (/logic/, /analog/) never emit 401 console errors on startup.
 */
export const GET = defineHandler(async (c) => {
  c.header('Cache-Control', 'no-store');
  const user = getUser();
  if (!user) {
    return { user: null, quota: null };
  }

  const quota = await getUserQuota(user.id);
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
    },
    quota,
  };
});
