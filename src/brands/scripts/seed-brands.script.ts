import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { faker } from '@faker-js/faker';
import { mkdir } from 'fs/promises';
import { dirname, resolve } from 'path';
import * as XLSX from 'xlsx';
import { BrandEntity } from '../entities/brand.entity';
import { Model } from 'mongoose';

@Injectable()
export class SeedBrandsScript {
    constructor(@InjectModel(BrandEntity.name) private readonly brandModel: Model<BrandEntity>) {}

    async execute(): Promise<void> {
        const { brands, seedCases } = this.createSeedBrands();

        await this.brandModel.insertMany(brands);
        await this.writeSeedCasesWorkbook(seedCases, resolve(process.cwd(), 'output', 'seed-data-cases.xlsx'));

        console.log(`${brands.length} Brands Seeded Successfully`);
    }

    private createSeedBrands(): {
        brands: Partial<BrandEntity>[];
        seedCases: Array<{
            caseName: string;
            description: string;
            brand: Partial<BrandEntity>;
        }>;
    } {
        const currentYear = new Date().getFullYear();
        const caseDefinitions = [
            {
                caseName: 'Case 1 - Startup',
                description: 'Modern startup with the minimum location count.',
                brand: {
                    brandName: `${faker.company.name()} Startup`,
                    yearFounded: currentYear,
                    headquarters: faker.location.city(),
                    numberOfLocations: 1,
                },
            },
            {
                caseName: 'Case 2 - Heritage',
                description: 'Legacy brand using the minimum supported founding year.',
                brand: {
                    brandName: `${faker.company.name()} Heritage`,
                    yearFounded: 1600,
                    headquarters: faker.location.city(),
                    numberOfLocations: 2,
                },
            },
            {
                caseName: 'Case 3 - Regional Retailer',
                description: 'Medium-sized regional retailer with a moderate store count.',
                brand: {
                    brandName: `${faker.company.name()} Retail`,
                    yearFounded: faker.number.int({ min: 1900, max: 1999 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: faker.number.int({ min: 10, max: 250 }),
                },
            },
            {
                caseName: 'Case 4 - Luxury',
                description: 'Premium brand with a small but global footprint.',
                brand: {
                    brandName: `${faker.company.name()} Luxury`,
                    yearFounded: faker.number.int({ min: 1950, max: 2015 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: faker.number.int({ min: 2, max: 20 }),
                },
            },
            {
                caseName: 'Case 5 - Tech',
                description: 'Tech company with many offices and a recent founding year.',
                brand: {
                    brandName: `${faker.company.name()} Tech`,
                    yearFounded: faker.number.int({ min: 2000, max: currentYear }),
                    headquarters: faker.location.city(),
                    numberOfLocations: faker.number.int({ min: 100, max: 5000 }),
                },
            },
            {
                caseName: 'Case 6 - Family Business',
                description: 'Small family business with only a couple of locations.',
                brand: {
                    brandName: `${faker.company.name()} Family`,
                    yearFounded: faker.number.int({ min: 1700, max: 1899 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: 2,
                },
            },
            {
                caseName: 'Case 7 - Enterprise',
                description: 'Large enterprise with the maximum location count used in the seed set.',
                brand: {
                    brandName: `${faker.company.name()} Enterprise`,
                    yearFounded: faker.number.int({ min: 1800, max: 1980 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: 10000,
                },
            },
            {
                caseName: 'Case 8 - Lifestyle',
                description: 'Lifestyle brand with a balanced profile.',
                brand: {
                    brandName: `${faker.company.name()} Lifestyle`,
                    yearFounded: faker.number.int({ min: 1980, max: 2020 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: faker.number.int({ min: 5, max: 75 }),
                },
            },
            {
                caseName: 'Case 9 - Artisan',
                description: 'Artisan label with a single flagship location.',
                brand: {
                    brandName: `${faker.company.name()} Artisan`,
                    yearFounded: faker.number.int({ min: 1600, max: 2024 }),
                    headquarters: faker.location.city(),
                    numberOfLocations: 1,
                },
            },
            {
                caseName: 'Case 10 - Sustainability',
                description: 'Sustainability-focused brand with broad but not extreme scale.',
                brand: {
                    brandName: `${faker.company.name()} Green`,
                    yearFounded: faker.number.int({ min: 1970, max: currentYear }),
                    headquarters: faker.location.city(),
                    numberOfLocations: faker.number.int({ min: 20, max: 500 }),
                },
            },
        ] as const;

        return {
            brands: caseDefinitions.map((seedCase) => seedCase.brand),
            seedCases: caseDefinitions.map((seedCase) => ({
                caseName: seedCase.caseName,
                description: seedCase.description,
                brand: seedCase.brand,
            })),
        };
    }

    private async writeSeedCasesWorkbook(
        seedCases: Array<{ caseName: string; description: string; brand: Partial<BrandEntity> }>,
        outputPath: string,
    ): Promise<void> {
        await mkdir(dirname(outputPath), { recursive: true });

        const worksheetRows = seedCases.map((seedCase) => ({
            caseName: seedCase.caseName,
            description: seedCase.description,
            brandName: seedCase.brand.brandName,
            yearFounded: seedCase.brand.yearFounded,
            headquarters: seedCase.brand.headquarters,
            numberOfLocations: seedCase.brand.numberOfLocations,
        }));

        const worksheet = XLSX.utils.json_to_sheet(worksheetRows);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Seed Cases');
        XLSX.writeFile(workbook, outputPath);
    }
}