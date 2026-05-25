import { Role } from './role.model';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  enabled: boolean;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}
