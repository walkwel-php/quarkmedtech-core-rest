// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { CreateOrderlineDto } from './create-orderline.dto';

export class UpdateOrderlineDto extends PartialType(CreateOrderlineDto) {}
