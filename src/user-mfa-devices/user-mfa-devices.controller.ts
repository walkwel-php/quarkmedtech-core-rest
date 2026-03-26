import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { userMfaDevicesService } from './user-mfa-devices.service';
import { CreateUserMfaDevicesDto } from './dto/create-user-mfa-devices.dto';
import { UpdateUserMfaDevicesDto } from './dto/update-user-mfa-devices.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { userMfaDevices } from './domain/user-mfa-devices';
import { AuthGuard } from '@nestjs/passport';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import { createPaginatedResponse } from '../utils/base-response';
import {
  UserMfaDevicesQueryDto,
  DeviceSortField,
} from './dto/user-mfa-devices-filter-options.dto';

@ApiTags('UserMfaDevices')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'user/mfa/devices',
  version: '1',
})
export class userMfaDevicesController {
  constructor(private readonly userMfaDevicesService: userMfaDevicesService) {}

  @Post()
  @ApiCreatedResponse({
    type: userMfaDevices,
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUserMfaDevicesDto: CreateUserMfaDevicesDto) {
    const device = this.userMfaDevicesService.create(createUserMfaDevicesDto);
    return {
      success: true,
      message: 'Device created successfully',
      data: device,
    };
  }

  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(userMfaDevices) })
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @CurrentUser() user: User,
    @Query() query: UserMfaDevicesQueryDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<DeviceSortField>(query, API_PAGE_LIMIT);

    const { items, meta } =
      await this.userMfaDevicesService.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      'User MFA devices fetched successfully',
      items,
      meta,
    );
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: userMfaDevices,
  })
  findById(@Param('id') id: string) {
    return this.userMfaDevicesService.findById(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: userMfaDevices,
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserMfaDevicesDto: UpdateUserMfaDevicesDto,
  ) {
    const device = await this.userMfaDevicesService.update(
      id,
      updateUserMfaDevicesDto,
    );
    return {
      success: true,
      message: 'Device updated successfully',
      data: device,
    };
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string) {
    return this.userMfaDevicesService.remove(id);
  }
}
