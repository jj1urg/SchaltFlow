import { defineHandler, type InferProps } from 'void';
import { getUser } from 'void/auth';
import { getUserQuota, listUserProjects } from '../src/lib/projectService';
import type { ProjectMetaDto, QuotaSummary } from '../src/lib/quota';

export interface HubUserDto {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  c.header('Cache-Control', 'no-store');
  const rawUser = getUser();

  if (!rawUser) {
    return {
      user: null as HubUserDto | null,
      projects: [] as ProjectMetaDto[],
      quota: null as QuotaSummary | null,
    };
  }

  const [projects, quota] = await Promise.all([
    listUserProjects(rawUser.id),
    getUserQuota(rawUser.id),
  ]);

  return {
    user: {
      id: rawUser.id,
      name: rawUser.name,
      email: rawUser.email,
      image: rawUser.image ?? null,
    } as HubUserDto | null,
    projects,
    quota: quota as QuotaSummary | null,
  };
});
