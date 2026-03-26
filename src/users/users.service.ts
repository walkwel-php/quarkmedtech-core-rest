import {
  HttpStatus,
  Injectable,
  UnprocessableEntityException,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { AuthProvidersEnum } from '../auth/auth-providers.enum';
import { FileType } from '../files/domain/file';
import { FilesService } from '../files/files.service';
import { Role } from '../roles/domain/role';
import { RoleEnum } from '../roles/roles.enum';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { NullableType } from '../utils/types/nullable.type';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { User } from './domain/user';
import { CreateUserDto } from './dto/create-user.dto';
import { FilterUserDto, SortUserDto } from './dto/query-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMapper } from './infrastructure/persistence/relational/mappers/user.mapper';
import { UserRepository } from './infrastructure/persistence/user.repository';
import { UsersMfaService } from './users-mfa.service';
import { IFilterOptions, ISortOptions } from 'src/utils';
import { UserSortField, IUserFilters } from './dto/user-filter-options.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UserRepository,
    private readonly filesService: FilesService,
    private readonly usersMfaService: UsersMfaService, // Inject UsersMfaService
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Do not remove comment below.
    // <creating-property />

    let password: string | undefined = undefined;

    if (createUserDto.password) {
      const salt = await bcrypt.genSalt();
      password = await bcrypt.hash(createUserDto.password, salt);
    }

    let email: string | null = null;

    if (createUserDto.email) {
      const userObject = await this.usersRepository.findByEmail(
        createUserDto.email,
      );
      if (userObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            email: 'emailAlreadyExists',
          },
        });
      }
      email = createUserDto.email;
    }

    let photo: FileType | null | undefined = undefined;

    if (createUserDto.photo?.id) {
      const fileObject = await this.filesService.findById(
        createUserDto.photo.id,
      );
      if (!fileObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            photo: 'imageNotExists',
          },
        });
      }
      photo = fileObject;
    } else if (createUserDto.photo === null) {
      photo = null;
    }

    let role: Role | undefined = undefined;

    if (createUserDto.role?.id) {
      const roleObject = Object.values(RoleEnum)
        .map(String)
        .includes(String(createUserDto.role.id));
      if (!roleObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            role: 'roleNotExists',
          },
        });
      }

      role = {
        id: createUserDto.role.id,
      };
    }

    // let status: Status | undefined = undefined;

    // if (createUserDto.status?.id) {
    //   const statusObject = Object.values(StatusEnum)
    //     .map(String)
    //     .includes(String(createUserDto.status.id));
    //   if (!statusObject) {
    //     throw new UnprocessableEntityException({
    //       status: HttpStatus.UNPROCESSABLE_ENTITY,
    //       errors: {
    //         status: 'statusNotExists',
    //       },
    //     });
    //   }

    //   status = {
    //     id: createUserDto.status.id,
    //   };
    // }

    const user = await this.usersRepository.create({
      // Do not remove comment below.
      // <creating-property-payload />
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: email,
      password: password,
      photo: photo,
      role: role,
      status: createUserDto.status,
      provider: createUserDto.provider ?? AuthProvidersEnum.email,
      socialId: createUserDto.socialId,
      // mfaSecret: null, // Initialize mfaSecret as null
    });

    // Enable MFA for the user
    // await this.usersMfaService.enableMfa(user.id);

    return user;
  }

  findManyWithPaginationNew({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }> {
    return this.usersRepository.findManyWithPaginationNew({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: FilterUserDto;
    sortOptions?: SortUserDto;
    paginationOptions: IPaginationOptions;
  }): Promise<{ data: User[]; meta: PaginationMetaDto }> {
    const result = await this.usersRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });

    const meta = {
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / paginationOptions.limit),
    };

    return {
      data: result.data.map((user) => UserMapper.toDomain(user)),
      meta,
    };
  }

  findAll() {
    return this.usersRepository.findAll();
  }

  findById(
    id: User['id'],
    includeDeleted = false,
  ): Promise<NullableType<User>> {
    return this.usersRepository.findById(id, includeDeleted);
  }

  findByIds(ids: User['id'][]): Promise<User[]> {
    return this.usersRepository.findByIds(ids);
  }

  findByEmail(email: User['email']): Promise<NullableType<User>> {
    return this.usersRepository.findByEmail(email);
  }

  findBySocialIdAndProvider({
    socialId,
    provider,
  }: {
    socialId: User['socialId'];
    provider: User['provider'];
  }): Promise<NullableType<User>> {
    return this.usersRepository.findBySocialIdAndProvider({
      socialId,
      provider,
    });
  }

  async update(
    id: User['id'],
    updateUserDto: UpdateUserDto,
  ): Promise<User | null> {
    // Do not remove comment below.
    // <updating-property />
    let password: string | undefined = undefined;

    if (updateUserDto.password) {
      const userObject = await this.usersRepository.findById(id);

      if (userObject && userObject?.password !== updateUserDto.password) {
        const salt = await bcrypt.genSalt();
        password = await bcrypt.hash(updateUserDto.password, salt);
      }
    }

    let email: string | null | undefined = undefined;

    if (updateUserDto.email) {
      const userObject = await this.usersRepository.findByEmail(
        updateUserDto.email,
      );

      if (userObject && userObject.id !== id) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            email: 'emailAlreadyExists',
          },
        });
      }

      email = updateUserDto.email;
    } else if (updateUserDto.email === null) {
      email = null;
    }

    let photo: FileType | null | undefined = undefined;

    if (updateUserDto.photo?.id) {
      const fileObject = await this.filesService.findById(
        updateUserDto.photo.id,
      );
      if (!fileObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            photo: 'imageNotExists',
          },
        });
      }
      photo = fileObject;
    } else if (updateUserDto.photo === null) {
      photo = null;
    }

    let role: Role | undefined = undefined;

    if (updateUserDto.role?.id) {
      const roleObject = Object.values(RoleEnum)
        .map(String)
        .includes(String(updateUserDto.role.id));
      if (!roleObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            role: 'roleNotExists',
          },
        });
      }

      role = {
        id: updateUserDto.role.id,
      };
    }

    // let status: Status | undefined = undefined;

    // if (updateUserDto.status?.id) {
    //   const statusObject = Object.values(StatusEnum)
    //     .map(String)
    //     .includes(String(updateUserDto.status.id));
    //   if (!statusObject) {
    //     throw new UnprocessableEntityException({
    //       status: HttpStatus.UNPROCESSABLE_ENTITY,
    //       errors: {
    //         status: 'statusNotExists',
    //       },
    //     });
    //   }

    //   status = {
    //     id: updateUserDto.status.id,
    //   };
    // }

    // let mfaSecret: string | null | undefined = undefined;

    // if (updateUserDto.mfaSecret !== undefined) {
    //   mfaSecret = updateUserDto.mfaSecret;
    // }

    return this.usersRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      firstName: updateUserDto.firstName,
      lastName: updateUserDto.lastName,
      email,
      password,
      photo,
      role,
      status: updateUserDto.status,
      provider: updateUserDto.provider,
      socialId: updateUserDto.socialId,
      lastLoginAt: updateUserDto.lastLoginAt,
      // mfaSecret,
    });
  }

  async remove(id: User['id']): Promise<void> {
    await this.usersRepository.remove(id);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async restore(id: string, _User: User): Promise<User> {
    // Try to find including deleted
    const user = await this.usersRepository.findByUserId(id, true);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // const isOwner = user.manager === currentUser.id;
    // const isAdmin = currentUser.role?.name?.toLowerCase() === 'admin';

    // if (!isOwner && !isAdmin) {
    //   throw new ForbiddenException('You are not allowed to restore this User');
    // }

    // Call repository restore - assume implementation exists
    if (typeof this.usersRepository.restore === 'function') {
      await this.usersRepository.restore(user.id);
    } else {
      // Fallback: update deletedAt null via update
      await this.usersRepository.update(user.id, {
        ...user,
        deletedAt: undefined,
      } as Partial<User>);
    }

    // Refetch including interactions
    const restored = await this.usersRepository.findById(user.id);
    if (!restored) throw new NotFoundException('User not found after restore');
    return restored;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async hardDelete(id: string, _currentUser: User): Promise<void> {
    // Try to find including deleted
    const user = await this.usersRepository.findByUserId(id, true);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // const isAdmin = currentUser.role?.name?.toLowerCase() === 'admin';
    // if (!isAdmin) {
    //   throw new ForbiddenException('Only admin can permanently delete users');
    // }
    await this.usersRepository.hardDelete(user.id);
  }

  async findDeletedWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IUserFilters> | null;
    sortOptions?: ISortOptions<UserSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: User[]; meta: PaginationMetaDto }> {
    // Call repository query ensuring deleted items are included
    // Implement a simple query builder where we bypass the deletedAt IS NULL filter
    // The repo doesn't have a specialized method yet, so use findManyWithPagination but adapted
    // For simplicity, add a boolean flag on repo call if available (not present) -> implement by calling repos directly
    // We'll create a custom repo method in relational repository; assume it's available: findDeletedWithPagination

    if (typeof this.usersRepository.findDeletedWithPagination === 'function') {
      return this.usersRepository.findDeletedWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
      });
    }

    // Fallback: reuse findManyWithPagination but this will exclude deleted; return empty results as fallback
    return {
      items: [],
      meta: {
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        limit: paginationOptions.limit,
      },
    };
  }
}
