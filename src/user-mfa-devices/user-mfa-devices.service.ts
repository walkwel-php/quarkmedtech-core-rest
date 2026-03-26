import {
  // common
  Injectable,
} from '@nestjs/common';
import { CreateUserMfaDevicesDto } from './dto/create-user-mfa-devices.dto';
import { UpdateUserMfaDevicesDto } from './dto/update-user-mfa-devices.dto';
import { userMfaDevicesRepository } from './infrastructure/persistence/user-mfa-devices.repository';
// import { IPaginationOptions } from '../utils/types/pagination-options';
import { userMfaDevices } from './domain/user-mfa-devices';
import * as speakeasy from 'speakeasy';
import { userMfaDevicesEntity } from './infrastructure/persistence/relational/entities/user-mfa-devices.entity';
import { userMfaDevicesMapper } from './infrastructure/persistence/relational/mappers/user-mfa-devices.mapper';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import {
  IDevicesFilters,
  DeviceSortField,
} from './dto/user-mfa-devices-filter-options.dto';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';

@Injectable()
export class userMfaDevicesService {
  constructor(
    // Dependencies here
    private readonly userMfaDevicesRepository: userMfaDevicesRepository,
  ) {}

  async create(createUserMfaDevicesDto: CreateUserMfaDevicesDto) {
    const existingDevice = await this.userMfaDevicesRepository.findByDeviceName(
      createUserMfaDevicesDto.user_id,
      createUserMfaDevicesDto.device_name,
    );
    if (existingDevice) {
      throw new Error('A device with this name already exists.');
    }
    const secret = speakeasy.generateSecret({
      name: `ViewRayApp ${createUserMfaDevicesDto.device_name}`,
    });
    const device_mfaSecret = secret.base32;

    const userMfaDevice: Partial<userMfaDevices> = {
      user_id: createUserMfaDevicesDto.user_id, // Wrap user_id in an object to match Partial<User>
      device_name: createUserMfaDevicesDto.device_name,
      device_mfa_secret: device_mfaSecret,
    };
    const savedEntity = await this.userMfaDevicesRepository.create(
      userMfaDevice as userMfaDevices,
    );

    return savedEntity; // Map the entity back to the domain object
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.userMfaDevicesRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
      },
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IDevicesFilters> | null;
    sortOptions?: ISortOptions<DeviceSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: userMfaDevices[]; meta: PaginationMetaDto }> {
    return this.userMfaDevicesRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: userMfaDevices['id']) {
    return this.userMfaDevicesRepository.findById(id);
  }

  findByIds(ids: userMfaDevices['id'][]) {
    return this.userMfaDevicesRepository.findByIds(ids);
  }

  findByUserId(userId: string): Promise<userMfaDevices[]> {
    if (!userId) {
      throw new Error('userId must be a valid string');
    }
    return this.userMfaDevicesRepository.findByUserId(userId);
  }

  async update(
    id: userMfaDevices['id'],
    updateUserMfaDevicesDto: UpdateUserMfaDevicesDto,
  ) {
    const device = await this.userMfaDevicesRepository.findById(id);
    if (!device) {
      throw new Error('Device not found');
    }
    if (
      updateUserMfaDevicesDto.device_name &&
      updateUserMfaDevicesDto.device_name !== device.device_name
    ) {
      const existingDevice =
        await this.userMfaDevicesRepository.findByDeviceName(
          updateUserMfaDevicesDto.user_id,
          updateUserMfaDevicesDto.device_name,
        );
      if (existingDevice) {
        throw new Error('A device with this name already exists.');
      }
    }

    const secret = speakeasy.generateSecret({
      name: `ViewRayApp ${updateUserMfaDevicesDto.device_name}`,
    });
    updateUserMfaDevicesDto.device_mfa_secret = secret.base32;

    const updatedDevice = Object.assign(
      new userMfaDevicesEntity(),
      userMfaDevicesMapper.toPersistence({
        ...device,
        ...updateUserMfaDevicesDto,
      }),
      updateUserMfaDevicesDto,
    );
    const savedDevice = await this.userMfaDevicesRepository.update(
      id,
      updatedDevice,
    );

    if (!savedDevice) {
      throw new Error('Failed to update device');
    }

    return savedDevice;
  }

  async remove(id: userMfaDevices['id']) {
    return this.userMfaDevicesRepository.remove(id);
  }
}
