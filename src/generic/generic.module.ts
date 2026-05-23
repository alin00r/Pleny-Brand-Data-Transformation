import { Global, Module } from '@nestjs/common';
import { BrandsConfigService} from './config.service';


@Global()
@Module({
  providers: [BrandsConfigService],
  exports: [BrandsConfigService]
})
export class GenericModule {}
