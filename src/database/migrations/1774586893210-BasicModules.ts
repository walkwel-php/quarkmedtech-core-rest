import { MigrationInterface, QueryRunner } from 'typeorm';

export class BasicModules1774586893210 implements MigrationInterface {
  name = 'BasicModules1774586893210';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_dc18daa696860586ba4667a9d31"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP CONSTRAINT "FK_view_ray_permission_label_parent_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP CONSTRAINT "FK_view_ray_permission_label_created_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" DROP CONSTRAINT "FK_view_ray_role_user_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" DROP CONSTRAINT "FK_view_ray_role_user_role_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" DROP CONSTRAINT "FK_view_ray_modules_createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" DROP CONSTRAINT "FK_view_ray_user_permission_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" DROP CONSTRAINT "FK_view_ray_user_permission_permission_label_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" DROP CONSTRAINT "FK_departmets_authorId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" DROP CONSTRAINT "FK_view_ray_user_department_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" DROP CONSTRAINT "FK_view_ray_user_department_department_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" DROP CONSTRAINT "FK_view_ray_role_permission_role_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" DROP CONSTRAINT "FK_view_ray_role_permission_permission_label_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_audit_logs_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_audit_logs_module_id"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."warehouse_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "warehouse" ("status" "public"."warehouse_status_enum" NOT NULL, "contactPhone" character varying, "location" character varying NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, CONSTRAINT "UQ_0d161ff801ab9adfdad6f20c417" UNIQUE ("slug"), CONSTRAINT "PK_965abf9f99ae8c5983ae74ebde8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."client_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "client" ("status" "public"."client_status_enum" NOT NULL, "address" character varying, "contactPhone" character varying, "contactEmail" character varying NOT NULL, "companyName" character varying NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, CONSTRAINT "UQ_3ce23f3709983d19bc42758b01e" UNIQUE ("slug"), CONSTRAINT "PK_96da49381769303a6515a8785c7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'FULFILLING', 'SHIPPED', 'COMPLETED', 'CANCELLED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_sourcechannel_enum" AS ENUM('EXECUTIVE', 'CLIENT_PORTAL')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_ordertype_enum" AS ENUM('MACHINE_SALE', 'SPARE_PART', 'MAINTENANCE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "order" ("specialInstructions" character varying, "shippingAddress" character varying, "desiredDeliveryDate" TIMESTAMP, "currency" character varying NOT NULL, "totalAmount" integer NOT NULL, "status" "public"."order_status_enum" NOT NULL, "sourceChannel" "public"."order_sourcechannel_enum" NOT NULL, "orderType" "public"."order_ordertype_enum" NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "clientId" uuid NOT NULL, CONSTRAINT "UQ_90f28a222275ec2fcf138b6b203" UNIQUE ("slug"), CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."partmaster_lifecyclestatus_enum" AS ENUM('ACTIVE', 'DEPRECATED', 'RETIRED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."partmaster_type_enum" AS ENUM('MACHINE', 'PARENT_ASSEMBLY', 'CHILD_ASSEMBLY', 'SPARE_PART', 'CONSUMABLE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "partmaster" ("unitOfMeasure" character varying, "revision" integer NOT NULL, "lifecycleStatus" "public"."partmaster_lifecyclestatus_enum" NOT NULL, "type" "public"."partmaster_type_enum" NOT NULL, "name" character varying NOT NULL, "partNumber" character varying NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "parentPartId" uuid, CONSTRAINT "UQ_301905fe709995d34315624fd55" UNIQUE ("slug"), CONSTRAINT "PK_8342b162a89834f892876931252" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."inventoryitem_status_enum" AS ENUM('AVAILABLE', 'RESERVED', 'DEPLETED', 'DAMAGED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "inventoryitem" ("receivedAt" TIMESTAMP, "status" "public"."inventoryitem_status_enum" NOT NULL, "warehouseLocation" character varying, "quantityReserved" integer NOT NULL, "quantityOnHand" integer NOT NULL, "lotNumber" character varying, "batchNumber" character varying NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "warehouseId" uuid NOT NULL, "partMasterId" uuid NOT NULL, CONSTRAINT "UQ_3cb54f389da3f576dc4c5331db4" UNIQUE ("slug"), CONSTRAINT "PK_0d4f2e856ce81f2f07d21fd3d6e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."inventorytransaction_transactiontype_enum" AS ENUM('RECEIPT', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'RESERVATION')`,
    );
    await queryRunner.query(
      `CREATE TABLE "inventorytransaction" ("executedAt" TIMESTAMP NOT NULL, "reason" character varying, "quantityDelta" integer NOT NULL, "transactionType" "public"."inventorytransaction_transactiontype_enum" NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "partMasterId" uuid, "warehouseId" uuid, "inventoryItemId" uuid NOT NULL, CONSTRAINT "UQ_3a1ef5b848b98780224c4bdbfbb" UNIQUE ("slug"), CONSTRAINT "PK_ff05ecbb73ac505ef6b3b2a3052" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."orderline_linestatus_enum" AS ENUM('PENDING', 'FULFILLED', 'CANCELLED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "orderline" ("lineStatus" "public"."orderline_linestatus_enum" NOT NULL, "lineTotal" integer NOT NULL, "unitPrice" integer NOT NULL, "quantity" integer NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "partMasterId" uuid NOT NULL, "orderId" uuid NOT NULL, CONSTRAINT "UQ_a85cd609b47d778f24403ced202" UNIQUE ("slug"), CONSTRAINT "PK_44f0ffec752c2e67874e73589c3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."machineinstance_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'DECOMMISSIONED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "machineinstance" ("status" "public"."machineinstance_status_enum" NOT NULL, "installedAt" TIMESTAMP, "serialNumber" character varying NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "slug" character varying NOT NULL, "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "clientId" uuid NOT NULL, "partMasterId" uuid NOT NULL, CONSTRAINT "UQ_efe14e90382e09c167670454681" UNIQUE ("slug"), CONSTRAINT "PK_f39ab3418d94aeca360a82cb968" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "granular_permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_26c2606ec31ecdb225e1d519ed2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "statusId"`);
    await queryRunner.query(`ALTER TABLE "user" ADD "roles" character varying`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD "permissions" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD "departments" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ADD "permissions" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ADD "permissionCount" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ADD "userCount" integer`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."file_status_enum" RENAME TO "file_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."file_status_enum" AS ENUM('temporary', 'permanent', 'deleted')`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" TYPE "public"."file_status_enum" USING "status"::"text"::"public"."file_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" SET DEFAULT 'temporary'`,
    );
    await queryRunner.query(`DROP TYPE "public"."file_status_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" DROP COLUMN "user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" ADD "user_id" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" ALTER COLUMN "device_mfa_secret" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."role_status_enum" RENAME TO "role_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."view_ray_role_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" TYPE "public"."view_ray_role_status_enum" USING "status"::"text"::"public"."view_ray_role_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(`DROP TYPE "public"."role_status_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "authorId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "session" DROP CONSTRAINT "PK_f55da76ac1c3ac420f444d2ff11"`,
    );
    await queryRunner.query(`ALTER TABLE "session" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "session" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "session" ADD CONSTRAINT "PK_f55da76ac1c3ac420f444d2ff11" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD CONSTRAINT "UQ_9652c9fbc3e6cbdf4ca68b34151" UNIQUE ("label_name")`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP COLUMN "label_parent_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD "label_parent_id" text`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."label_status_enum" RENAME TO "label_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."view_ray_permission_label_label_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" TYPE "public"."view_ray_permission_label_label_status_enum" USING "label_status"::"text"::"public"."view_ray_permission_label_label_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(`DROP TYPE "public"."label_status_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ALTER COLUMN "role_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" ALTER COLUMN "isVisible" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ALTER COLUMN "permission_label_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ADD CONSTRAINT "UQ_919cbc8750462253fa6a4bf76d7" UNIQUE ("name")`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "dept_id" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "departmets" DROP COLUMN "module_id"`);
    await queryRunner.query(`ALTER TABLE "departmets" ADD "module_id" text`);
    await queryRunner.query(`ALTER TABLE "departmets" DROP COLUMN "manager"`);
    await queryRunner.query(`ALTER TABLE "departmets" ADD "manager" text`);
    await queryRunner.query(
      `ALTER TYPE "public"."depart_status_enum" RENAME TO "depart_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."departmets_status_enum" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" TYPE "public"."departmets_status_enum" USING "status"::"text"::"public"."departmets_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(`DROP TYPE "public"."depart_status_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ALTER COLUMN "department_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ALTER COLUMN "permission_label_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ALTER COLUMN "role_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ALTER COLUMN "module_id" DROP NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "impact"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" ADD "impact" text`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "meta"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" ADD "meta" jsonb`);
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ADD CONSTRAINT "FK_2c4ff342ca1224e5b7d3c2a67ee" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_9b27855a9c2ade186e5c55d1ec3" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "partmaster" ADD CONSTRAINT "FK_fc28d1519301506ccce8fd55b28" FOREIGN KEY ("parentPartId") REFERENCES "partmaster"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD CONSTRAINT "FK_961c0fc9c129e277a600da7a561" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ADD CONSTRAINT "FK_68a2ffae2b1801c1d2985918845" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ADD CONSTRAINT "FK_a711b464a500c79077ecc0c86d0" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventoryitem" ADD CONSTRAINT "FK_6f671a046823763cc7031c95962" FOREIGN KEY ("warehouseId") REFERENCES "warehouse"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventoryitem" ADD CONSTRAINT "FK_f59178335978740dc3691c9d790" FOREIGN KEY ("partMasterId") REFERENCES "partmaster"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" ADD CONSTRAINT "FK_e3d710cde373ce1c015d57c0b41" FOREIGN KEY ("partMasterId") REFERENCES "partmaster"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" ADD CONSTRAINT "FK_86e46d5e29ccd334ce827393261" FOREIGN KEY ("warehouseId") REFERENCES "warehouse"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" ADD CONSTRAINT "FK_072fbd0c9792433bcfef0f44fc5" FOREIGN KEY ("inventoryItemId") REFERENCES "inventoryitem"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "orderline" ADD CONSTRAINT "FK_652f04a0fbe15585f0bb36123f5" FOREIGN KEY ("partMasterId") REFERENCES "partmaster"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "orderline" ADD CONSTRAINT "FK_cf4e63a17005c1e577c0fd6edf0" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "machineinstance" ADD CONSTRAINT "FK_8045124550a314e4fdaeec58497" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "machineinstance" ADD CONSTRAINT "FK_d1a4b5b70d7702d03248e3b01ee" FOREIGN KEY ("partMasterId") REFERENCES "partmaster"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" ADD CONSTRAINT "FK_3719075946eb7923f0870c8ead7" FOREIGN KEY ("createdBy") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ADD CONSTRAINT "FK_872a87f92e4a0e120f574e58094" FOREIGN KEY ("permission_label_id") REFERENCES "view_ray_permission_label"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ADD CONSTRAINT "FK_22459b73e5eba89efd3bcfa21d0" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ADD CONSTRAINT "FK_780e0a96f0c566d419f2f6b3ca4" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ADD CONSTRAINT "FK_6e1b093ea04198957d39a3aa4ae" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ADD CONSTRAINT "FK_0fda781028fc0c57d9059c34509" FOREIGN KEY ("department_id") REFERENCES "departmets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ADD CONSTRAINT "FK_7464235a96c65d5979ca5b6e59f" FOREIGN KEY ("permission_label_id") REFERENCES "view_ray_permission_label"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ADD CONSTRAINT "FK_39474bc355de613e12f68d5af6f" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "FK_bd2726fd31b35443f2245b93ba0" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_bd2726fd31b35443f2245b93ba0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" DROP CONSTRAINT "FK_39474bc355de613e12f68d5af6f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" DROP CONSTRAINT "FK_7464235a96c65d5979ca5b6e59f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" DROP CONSTRAINT "FK_0fda781028fc0c57d9059c34509"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" DROP CONSTRAINT "FK_6e1b093ea04198957d39a3aa4ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" DROP CONSTRAINT "FK_780e0a96f0c566d419f2f6b3ca4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" DROP CONSTRAINT "FK_22459b73e5eba89efd3bcfa21d0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" DROP CONSTRAINT "FK_872a87f92e4a0e120f574e58094"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" DROP CONSTRAINT "FK_3719075946eb7923f0870c8ead7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "machineinstance" DROP CONSTRAINT "FK_d1a4b5b70d7702d03248e3b01ee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "machineinstance" DROP CONSTRAINT "FK_8045124550a314e4fdaeec58497"`,
    );
    await queryRunner.query(
      `ALTER TABLE "orderline" DROP CONSTRAINT "FK_cf4e63a17005c1e577c0fd6edf0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "orderline" DROP CONSTRAINT "FK_652f04a0fbe15585f0bb36123f5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" DROP CONSTRAINT "FK_072fbd0c9792433bcfef0f44fc5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" DROP CONSTRAINT "FK_86e46d5e29ccd334ce827393261"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventorytransaction" DROP CONSTRAINT "FK_e3d710cde373ce1c015d57c0b41"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventoryitem" DROP CONSTRAINT "FK_f59178335978740dc3691c9d790"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inventoryitem" DROP CONSTRAINT "FK_6f671a046823763cc7031c95962"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" DROP CONSTRAINT "FK_a711b464a500c79077ecc0c86d0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" DROP CONSTRAINT "FK_68a2ffae2b1801c1d2985918845"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP CONSTRAINT "FK_961c0fc9c129e277a600da7a561"`,
    );
    await queryRunner.query(
      `ALTER TABLE "partmaster" DROP CONSTRAINT "FK_fc28d1519301506ccce8fd55b28"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_9b27855a9c2ade186e5c55d1ec3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" DROP CONSTRAINT "FK_2c4ff342ca1224e5b7d3c2a67ee"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "meta"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" ADD "meta" json`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "impact"`);
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD "impact" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ALTER COLUMN "module_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ALTER COLUMN "role_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ALTER COLUMN "permission_label_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ALTER COLUMN "department_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."depart_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" TYPE "public"."depart_status_enum_old" USING "status"::"text"::"public"."depart_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(`DROP TYPE "public"."departmets_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."depart_status_enum_old" RENAME TO "depart_status_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "departmets" DROP COLUMN "manager"`);
    await queryRunner.query(
      `ALTER TABLE "departmets" ADD "manager" character varying NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "departmets" DROP COLUMN "module_id"`);
    await queryRunner.query(
      `ALTER TABLE "departmets" ADD "module_id" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ALTER COLUMN "dept_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" DROP CONSTRAINT "UQ_919cbc8750462253fa6a4bf76d7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ALTER COLUMN "permission_label_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" ALTER COLUMN "isVisible" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ALTER COLUMN "role_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."label_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" TYPE "public"."label_status_enum_old" USING "label_status"::"text"::"public"."label_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ALTER COLUMN "label_status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."view_ray_permission_label_label_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."label_status_enum_old" RENAME TO "label_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP COLUMN "label_parent_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD "label_parent_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" DROP CONSTRAINT "UQ_9652c9fbc3e6cbdf4ca68b34151"`,
    );
    await queryRunner.query(
      `ALTER TABLE "session" DROP CONSTRAINT "PK_f55da76ac1c3ac420f444d2ff11"`,
    );
    await queryRunner.query(`ALTER TABLE "session" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "session" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "session" ADD CONSTRAINT "PK_f55da76ac1c3ac420f444d2ff11" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "authorId" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."role_status_enum_old" AS ENUM('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" TYPE "public"."role_status_enum_old" USING "status"::"text"::"public"."role_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`,
    );
    await queryRunner.query(`DROP TYPE "public"."view_ray_role_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."role_status_enum_old" RENAME TO "role_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" ALTER COLUMN "device_mfa_secret" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" DROP COLUMN "user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_mfa_devices" ADD "user_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."file_status_enum_old" AS ENUM('temporary', 'permanent')`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" TYPE "public"."file_status_enum_old" USING "status"::"text"::"public"."file_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "file" ALTER COLUMN "status" SET DEFAULT 'temporary'`,
    );
    await queryRunner.query(`DROP TYPE "public"."file_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."file_status_enum_old" RENAME TO "file_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" DROP COLUMN "userCount"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" DROP COLUMN "permissionCount"`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role" DROP COLUMN "permissions"`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "departments"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "permissions"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "roles"`);
    await queryRunner.query(`ALTER TABLE "user" ADD "statusId" integer`);
    await queryRunner.query(`DROP TABLE "granular_permissions"`);
    await queryRunner.query(`DROP TABLE "machineinstance"`);
    await queryRunner.query(`DROP TYPE "public"."machineinstance_status_enum"`);
    await queryRunner.query(`DROP TABLE "orderline"`);
    await queryRunner.query(`DROP TYPE "public"."orderline_linestatus_enum"`);
    await queryRunner.query(`DROP TABLE "inventorytransaction"`);
    await queryRunner.query(
      `DROP TYPE "public"."inventorytransaction_transactiontype_enum"`,
    );
    await queryRunner.query(`DROP TABLE "inventoryitem"`);
    await queryRunner.query(`DROP TYPE "public"."inventoryitem_status_enum"`);
    await queryRunner.query(`DROP TABLE "partmaster"`);
    await queryRunner.query(`DROP TYPE "public"."partmaster_type_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."partmaster_lifecyclestatus_enum"`,
    );
    await queryRunner.query(`DROP TABLE "order"`);
    await queryRunner.query(`DROP TYPE "public"."order_ordertype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."order_sourcechannel_enum"`);
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
    await queryRunner.query(`DROP TABLE "client"`);
    await queryRunner.query(`DROP TYPE "public"."client_status_enum"`);
    await queryRunner.query(`DROP TABLE "warehouse"`);
    await queryRunner.query(`DROP TYPE "public"."warehouse_status_enum"`);
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "FK_audit_logs_module_id" FOREIGN KEY ("module_id") REFERENCES "view_ray_modules"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "FK_audit_logs_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ADD CONSTRAINT "FK_view_ray_role_permission_permission_label_id" FOREIGN KEY ("permission_label_id") REFERENCES "view_ray_permission_label"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_permission" ADD CONSTRAINT "FK_view_ray_role_permission_role_id" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ADD CONSTRAINT "FK_view_ray_user_department_department_id" FOREIGN KEY ("department_id") REFERENCES "departmets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_department" ADD CONSTRAINT "FK_view_ray_user_department_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "departmets" ADD CONSTRAINT "FK_departmets_authorId" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ADD CONSTRAINT "FK_view_ray_user_permission_permission_label_id" FOREIGN KEY ("permission_label_id") REFERENCES "view_ray_permission_label"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_user_permission" ADD CONSTRAINT "FK_view_ray_user_permission_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_modules" ADD CONSTRAINT "FK_view_ray_modules_createdBy" FOREIGN KEY ("createdBy") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ADD CONSTRAINT "FK_view_ray_role_user_role_id" FOREIGN KEY ("role_id") REFERENCES "view_ray_role"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_role_user" ADD CONSTRAINT "FK_view_ray_role_user_user_id" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD CONSTRAINT "FK_view_ray_permission_label_created_by" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "view_ray_permission_label" ADD CONSTRAINT "FK_view_ray_permission_label_parent_id" FOREIGN KEY ("label_parent_id") REFERENCES "view_ray_permission_label"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_dc18daa696860586ba4667a9d31" FOREIGN KEY ("statusId") REFERENCES "status"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
