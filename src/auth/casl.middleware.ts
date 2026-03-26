import {
  ForbiddenException,
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { defineAbilitiesFor, Actions, Subjects } from './abilities';
import { GranularPermissionsService } from '../granular-permissions/granular-permissions.service';

@Injectable()
export class CaslAbilityGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private granularPermissionsService: GranularPermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredAbilities = this.reflector.get<[Actions, Subjects][]>(
      'abilities',
      context.getHandler(),
    );
    if (!requiredAbilities) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // code snippet to fetch user permission both individually and through roles
    const userRoles = await this.granularPermissionsService.getUserRoles(
      user.id,
    );
    const rolesName = userRoles
      .filter((role) => role !== null)
      .map((role) => ({
        id: role.id,
        name: role.name,
      })); // Convert role names to JSON objects
    // Fetch permissions for the user
    const userPermissions =
      await this.granularPermissionsService.getUserPermissions(
        user.id,
        rolesName,
      );

    const permissions = userPermissions.map((perm) => ({
      id: perm.id,
      name: perm.label_name,
    }));
    const permissionLabels: string[] = [];
    permissions.forEach((permission) => {
      if (!permissionLabels.includes(permission.name)) {
        permissionLabels.push(permission.name);
      }
    });

    const ability = defineAbilitiesFor(user, permissionLabels, rolesName);
    requiredAbilities.forEach(([action, subject]) => {
      if (!ability.can(action, subject)) {
        throw new ForbiddenException(
          `You are not allowed to ${action} ${subject}`,
        );
      }
    });

    return true;
  }
}
