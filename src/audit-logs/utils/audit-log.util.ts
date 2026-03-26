export const AuditLogActions: Record<string, string> = {
  'auth/email/login': 'Login Attempt',
  'auth/email/register': 'User Registration',
  'auth/email/logout': 'Logout',
  'departments/create': 'Create Department',
  'departments/update': 'Update Department',
  'departments/delete': 'Delete Department',
  'departments/get': 'Get Departments',
  'users/create': 'Create User',
  'users/update': 'Update User',
  'users/delete': 'Delete User',
  'users/get': 'Get Users',
};

export const AuditLogModules: Record<string, string> = {
  'auth/email/login': 'Authentication',
  'auth/email/register': 'User',
  'auth/email/logout': 'Logout',
  'departments/create': 'Department',
  'departments/update': 'Department',
  'departments/delete': 'Department',
  'departments/get': 'Department',
  'users/create': 'User',
  'users/update': 'User',
  'users/delete': 'User',
  'users/get': 'User',
};
