// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { CreateInventoryitemDto } from './create-inventoryitem.dto';

export class UpdateInventoryitemDto extends PartialType(
  CreateInventoryitemDto,
) {}
