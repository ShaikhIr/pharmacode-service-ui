import { RoleName } from '@core/models/role.model';

export interface NavItem {
  /** Translation key resolved at render time. */
  labelKey: string;
  icon: string;
  route?: string;
  roles?: RoleName[];
  children?: NavItem[];
}

export const NAVIGATION: NavItem[] = [
  {
    labelKey: 'nav.dashboard',
    icon: 'pi pi-home',
    route: '/dashboard',
  },
  {
    labelKey: 'nav.pharmaCodes',
    icon: 'pi pi-hashtag',
    route: '/pharma-codes',
    roles: [RoleName.ADMIN, RoleName.PACKAGING_DEV, RoleName.USER],
  },
  {
    labelKey: 'nav.administration',
    icon: 'pi pi-cog',
    roles: [RoleName.ADMIN],
    children: [
      { labelKey: 'nav.users', icon: 'pi pi-users', route: '/users', roles: [RoleName.ADMIN] },
      { labelKey: 'nav.plants', icon: 'pi pi-building', route: '/plants', roles: [RoleName.ADMIN] },
      { labelKey: 'nav.companyCodes', icon: 'pi pi-briefcase', route: '/company-codes', roles: [RoleName.ADMIN] },
      { labelKey: 'nav.materials', icon: 'pi pi-box', route: '/materials', roles: [RoleName.ADMIN] },
      { labelKey: 'nav.pharmaCodeGroups', icon: 'pi pi-sliders-h', route: '/pharma-code-groups', roles: [RoleName.ADMIN] },
      { labelKey: 'nav.auditLogs', icon: 'pi pi-history', route: '/audit-logs', roles: [RoleName.ADMIN] },
    ],
  },
];
