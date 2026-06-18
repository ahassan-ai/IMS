import { Module, Global } from '@nestjs/common';
import { SecretsManager } from './secrets.manager';

@Global()
@Module({
  providers: [SecretsManager],
  exports: [SecretsManager],
})
export class SecretsModule {}
