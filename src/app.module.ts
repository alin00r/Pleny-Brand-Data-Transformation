import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CONFIG_VALIDATION_JOI } from './generic/constants/config.codes';
import { GenericModule } from './generic/generic.module';
import { BrandsConfigService } from './generic/config.service';
import { BrandEntity, BrandSchema } from './brands/entities/brand.entity';
import { ExportBrandsScript } from './brands/scripts/export-brands.script';
import { ImportBrandsScript } from './brands/scripts/import-brands.script';
import { SeedBrandsScript } from './brands/scripts/seed-brands.script';
import { TransformBrandsScript } from './brands/scripts/transform-brands.script';


@Module({
    imports: [
          ConfigModule.forRoot({
          cache: true,
          isGlobal: true,
          validationSchema: CONFIG_VALIDATION_JOI
        }),
          GenericModule,
          MongooseModule.forRootAsync({
          imports: [ConfigModule],
          inject: [BrandsConfigService],
          useFactory: async (configService: BrandsConfigService) => ({
            uri: configService.databaseConfig.host
          })
        }),
        MongooseModule.forFeature([
          {
            name: BrandEntity.name,
            schema: BrandSchema,
          },
        ]),
  ],
  controllers: [],
  providers: [ImportBrandsScript, TransformBrandsScript, SeedBrandsScript, ExportBrandsScript],
  exports: [ImportBrandsScript, TransformBrandsScript, SeedBrandsScript, ExportBrandsScript],
})
export class AppModule {}
