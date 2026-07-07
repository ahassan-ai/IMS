import { Module } from '@nestjs/common';
import { IntegrationsModule } from '../integrations/integrations.module';
import { PublicApiModule } from '../public-api/public-api.module';
import { WebhooksModule } from '../webhooks/webhooks.module';

@Module({
  imports: [IntegrationsModule, PublicApiModule, WebhooksModule],
  exports: [IntegrationsModule, PublicApiModule, WebhooksModule],
})
export class IntegrationDomainModule {}
