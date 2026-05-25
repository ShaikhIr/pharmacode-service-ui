export const RoleName = {
  ADMIN: 'ROLE_ADMIN',
  USER: 'ROLE_USER',
  PACKAGING_DEV: 'ROLE_PACKAGING_DEV',
} as const;

export type RoleName = (typeof RoleName)[keyof typeof RoleName];

export interface Role {
  id: number;
  name: RoleName;
  description?: string;
}
