import {
  AbilityBuilder,
  createMongoAbility,
  MongoAbility,
} from '@casl/ability';

export type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
export type Subjects = 'User' | 'Role' | 'Permission' | 'all';

export type AppAbility = MongoAbility<[Actions, Subjects]>;

export function defineAbilitiesFor(
  user: any,
  permissionLabels: any,
  rolesName: any,
): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);
  rolesName = rolesName.map((role) => role.name);
  if (rolesName.includes('Admin')) {
    can('manage', 'all');
  } else {
    permissionLabels.forEach((perm) => {
      const [subjectRaw, actionRaw] = perm.split('.'); // e.g. "user.read"

      if (!subjectRaw || !actionRaw) return;

      const action = actionRaw.toLowerCase() as Actions;
      // const subject = subjectRaw.charAt(0).toUpperCase() + subjectRaw.slice(1);
      can(action, subjectRaw as Subjects);
    });
  }

  return build();
}
