import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  SerializeOptions,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { API_PAGE_LIMIT } from '../constants/common.constant';
import { Roles } from '../roles/roles.decorator';
import { RoleEnum } from '../roles/roles.enum';
import { RolesGuard } from '../roles/roles.guard';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { NullableType } from '../utils/types/nullable.type';
import { User } from './domain/user';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserQueryDto, UserSortField } from './dto/user-filter-options.dto';
import { extractQueryOptions } from 'src/utils';
import { createPaginatedResponse } from '../utils/base-response';
import { CaslAbilityGuard } from '../auth/casl.middleware';

@ApiBearerAuth()
@Roles(RoleEnum.admin)
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiTags('Users')
@Controller({
  path: 'users',
  version: '1',
})
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiCreatedResponse({
    type: User,
  })
  @SerializeOptions({
    groups: ['admin'],
  })
  @Post()
  @SetMetadata('abilities', [['add', 'users']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createProfileDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createProfileDto);
  }

  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(User) })
  @SetMetadata('abilities', [['browse', 'users']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAllUsers(@CurrentUser() user: User, @Query() query: UserQueryDto) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<UserSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.usersService.findManyWithPaginationNew({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId: user?.id,
    });
    return createPaginatedResponse('Users fetched successfully', items, meta);
  }

  // @ApiOkResponse({
  //   type: PaginatedResponse(User),
  // })
  // @SerializeOptions({
  //   groups: ['admin'],
  // })
  // @ApiQuery({
  //   name: 'page',
  //   required: false,
  //   type: Number,
  //   description: 'Page number for pagination',
  //   example: 2,
  // })
  // @ApiQuery({
  //   name: 'limit',
  //   required: false,
  //   type: Number,
  //   description: 'Number of items per page',
  //   example: 20,
  // })
  // @ApiQuery({
  //   name: 'firstName',
  //   required: false,
  //   type: String,
  //   description: 'Filter users by first name (partial, case-insensitive)',
  //   example: 'John',
  // })
  // @ApiQuery({
  //   name: 'lastName',
  //   required: false,
  //   type: String,
  //   description: 'Filter users by last name (partial, case-insensitive)',
  //   example: 'Doe',
  // })
  // @ApiQuery({
  //   name: 'email',
  //   required: false,
  //   type: String,
  //   description: 'Filter users by email (partial, case-insensitive)',
  //   example: 'john.doe@example.com',b',
  // })
  // @ApiQuery({
  //   name: 'status',
  //   required: false,
  //   type: Number,
  //   description: 'Filter users by status ID',
  //   example: 1,
  // })
  // @ApiQuery({
  //   name: 'role',
  //   required: false,
  //   type: Number,
  //   description: 'Filter users by role ID',
  //   example: 2,
  // })
  // @ApiQuery({
  //   name: 'orderBy',
  //   required: false,
  //   enum: ['createdAt', 'updatedAt', 'firstName', 'lastName', 'email'],
  //   description: 'Field to sort users by',
  //   example: 'createdAt',
  // })
  // @ApiQuery({
  //   name: 'order',
  //   required: false,
  //   enum: ['ASC', 'DESC'],
  //   description: 'Sort direction',
  //   example: 'DESC',
  // })
  // @Get()
  // @SetMetadata('abilities', [['read', 'Users']])
  // @UseGuards(CaslAbilityGuard)
  // @HttpCode(HttpStatus.OK)
  // async findAll(
  //   @Query() filterOptions: FilterUserDto,
  //   @Query() sortOptions: SortUserDto,
  //   @Query('page') page?: number,
  //   @Query('limit') limit?: number,
  // ) {
  //   const safePage = page ?? 1;
  //   let safeLimit = limit ?? 10;
  //   if (safeLimit > API_PAGE_LIMIT) {
  //     safeLimit = API_PAGE_LIMIT;
  //   }

  //   const result = await this.usersService.findManyWithPagination({
  //     filterOptions,
  //     sortOptions,
  //     paginationOptions: {
  //       page: safePage,
  //       limit: safeLimit,
  //     },
  //   });

  //   return createResponse(
  //     'user fetched successfully',
  //     result.data,
  //     result.meta,
  //   );
  // }

  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(User) })
  @Get('deleted')
  @SetMetadata('abilities', [['delete', 'users']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async findDeleted(@Query() query: UserQueryDto) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<UserSortField>(query, API_PAGE_LIMIT);
    const { items, meta } = await this.usersService.findDeletedWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });
    return createPaginatedResponse(
      'Deleted users fetched successfully',
      items,
      meta,
    );
  }

  @ApiOkResponse({ type: User })
  @Get('stat')
  @HttpCode(HttpStatus.OK)
  async stat() {
    const users = await this.usersService.findAll();
    return {
      success: true,
      message: 'Stats processed successfully',
      data: users,
    };
  }

  @ApiOkResponse({
    type: User,
  })
  @SerializeOptions({
    groups: ['admin'],
  })
  @SetMetadata('abilities', [['read', 'users']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  findOne(@Param('id') id: User['id']): Promise<NullableType<User>> {
    return this.usersService.findById(id, true);
  }

  @ApiOkResponse({
    type: User,
  })
  @SerializeOptions({
    groups: ['admin'],
  })
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @SetMetadata('abilities', [['edit', 'users']])
  @UseGuards(CaslAbilityGuard)
  update(
    @Param('id') id: User['id'],
    @Body() updateProfileDto: UpdateUserDto,
  ): Promise<User | null> {
    return this.usersService.update(id, updateProfileDto);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @SetMetadata('abilities', [['delete', 'users']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: User['id']): Promise<void> {
    return this.usersService.remove(id);
  }

  @ApiOkResponse({ type: User })
  @ApiBearerAuth()
  @SetMetadata('abilities', [['delete', 'users']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'User ID',
  })
  async restore(@Param('id') id: string, @CurrentUser() currentUser: User) {
    const user = await this.usersService.restore(id, currentUser);
    return {
      success: true,
      message: 'User restored successfully',
      data: user,
    };
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @SetMetadata('abilities', [['delete', 'users']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/permanent')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'User ID',
  })
  async hardDelete(@Param('id') id: string, @CurrentUser() user: User) {
    await this.usersService.hardDelete(id, user);
  }
}
