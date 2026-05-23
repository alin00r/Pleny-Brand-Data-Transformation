import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExportBrandsScript } from './brands/scripts/export-brands.script';
import { ImportBrandsScript } from './brands/scripts/import-brands.script';
import { SeedBrandsScript } from './brands/scripts/seed-brands.script';
import { TransformBrandsScript } from './brands/scripts/transform-brands.script';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    bufferLogs: true,
  });

  try {
    const importBrandsScript = app.get(ImportBrandsScript);
    const transformBrandsScript = app.get(TransformBrandsScript);
    const seedBrandsScript = app.get(SeedBrandsScript);
    const exportBrandsScript = app.get(ExportBrandsScript);

    await importBrandsScript.execute();
    await transformBrandsScript.execute();
    await seedBrandsScript.execute();
    await exportBrandsScript.execute();
  } finally {
    await app.close();
  }
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
