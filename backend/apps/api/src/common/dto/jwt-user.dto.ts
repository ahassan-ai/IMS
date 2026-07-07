export interface JwtUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  permissions: string[];
  departmentId?: string;
  siteId?: string;
  isActive: boolean;
}
