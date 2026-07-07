import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { WebhooksService } from './webhooks.service';
import { DomainEvent } from '../event-emitter/event-emitter.service';

@Injectable()
export class WebhooksListener {
  private readonly logger = new Logger(WebhooksListener.name);

  constructor(private readonly webhooksService: WebhooksService) {}

  @OnEvent('audit.created')
  async handleAuditCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('audit.created', event.payload);
  }

  @OnEvent('audit.updated')
  async handleAuditUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('audit.updated', event.payload);
  }

  @OnEvent('audit.completed')
  async handleAuditCompleted(event: DomainEvent) {
    await this.webhooksService.dispatch('audit.completed', event.payload);
  }

  @OnEvent('finding.created')
  async handleFindingCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('finding.created', event.payload);
  }

  @OnEvent('finding.updated')
  async handleFindingUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('finding.updated', event.payload);
  }

  @OnEvent('finding.closed')
  async handleFindingClosed(event: DomainEvent) {
    await this.webhooksService.dispatch('finding.closed', event.payload);
  }

  @OnEvent('ncr.created')
  async handleNcrCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('ncr.created', event.payload);
  }

  @OnEvent('ncr.updated')
  async handleNcrUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('ncr.updated', event.payload);
  }

  @OnEvent('ncr.closed')
  async handleNcrClosed(event: DomainEvent) {
    await this.webhooksService.dispatch('ncr.closed', event.payload);
  }

  @OnEvent('capa.created')
  async handleCapaCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('capa.created', event.payload);
  }

  @OnEvent('capa.updated')
  async handleCapaUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('capa.updated', event.payload);
  }

  @OnEvent('capa.closed')
  async handleCapaClosed(event: DomainEvent) {
    await this.webhooksService.dispatch('capa.closed', event.payload);
  }

  @OnEvent('document.created')
  async handleDocumentCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('document.created', event.payload);
  }

  @OnEvent('document.updated')
  async handleDocumentUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('document.updated', event.payload);
  }

  @OnEvent('document.approved')
  async handleDocumentApproved(event: DomainEvent) {
    await this.webhooksService.dispatch('document.approved', event.payload);
  }

  @OnEvent('document.published')
  async handleDocumentPublished(event: DomainEvent) {
    await this.webhooksService.dispatch('document.published', event.payload);
  }

  @OnEvent('risk.created')
  async handleRiskCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('risk.created', event.payload);
  }

  @OnEvent('risk.updated')
  async handleRiskUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('risk.updated', event.payload);
  }

  @OnEvent('certificate.created')
  async handleCertificateCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('certificate.created', event.payload);
  }

  @OnEvent('certificate.expiring')
  async handleCertificateExpiring(event: DomainEvent) {
    await this.webhooksService.dispatch('certificate.expiring', event.payload);
  }

  @OnEvent('user.created')
  async handleUserCreated(event: DomainEvent) {
    await this.webhooksService.dispatch('user.created', event.payload);
  }

  @OnEvent('user.updated')
  async handleUserUpdated(event: DomainEvent) {
    await this.webhooksService.dispatch('user.updated', event.payload);
  }

  @OnEvent('training.completed')
  async handleTrainingCompleted(event: DomainEvent) {
    await this.webhooksService.dispatch('training.completed', event.payload);
  }
}
