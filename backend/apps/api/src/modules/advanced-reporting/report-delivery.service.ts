import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import { ReportExecution } from './entities/report-execution.entity';
import { MailService } from '../mail/mail.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';

@Injectable()
export class ReportDeliveryService {
  private readonly logger = new Logger(ReportDeliveryService.name);

  constructor(
    @InjectRepository(ReportExecution)
    private executionRepo: Repository<ReportExecution>,
    private mailService: MailService,
    private whatsappService: WhatsAppService,
  ) {}

  async emailReport(executionId: string, recipients: string[], userId?: string): Promise<void> {
    const execution = await this.executionRepo.findOne({ where: { id: executionId }, relations: { reportDef: true } });
    if (!execution) throw new NotFoundException(`Execution ${executionId} not found`);
    if (!execution.filePath || !fs.existsSync(execution.filePath)) {
      throw new BadRequestException('Report file not found');
    }

    const def = execution.reportDef;
    const fileName = path.basename(execution.filePath);
    const fileBuffer = fs.readFileSync(execution.filePath);

    for (const recipient of recipients) {
      try {
        if (recipient.startsWith('wa:')) {
          const phone = recipient.substring(3);
          const message = `📊 *${def.name}*\n\nReport: ${def.name}\nGenerated: ${execution.completedAt?.toLocaleString() || ''}\nFormat: ${execution.format.toUpperCase()}\n\nIMS Platform — Automated Report`;
          await this.whatsappService.sendMessage(phone, message);
          this.logger.log(`Report ${executionId} sent via WhatsApp to ${phone}`);
        } else {
          const html = `
            <h2>${def.name}</h2>
            <p>Please find the report attached.</p>
            <p><strong>Generated:</strong> ${execution.completedAt?.toLocaleString() || ''}</p>
            <p><strong>Format:</strong> ${execution.format.toUpperCase()}</p>
            <hr/>
            <p style="color:#999;font-size:12px">IMS Platform — Automated Report</p>`;
          await this.mailService.sendMail(recipient, `Report: ${def.name}`, html);
          this.logger.log(`Report ${executionId} emailed to ${recipient}`);
        }
      } catch (err: unknown) {
        this.logger.error(`Failed to deliver report to ${recipient}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }
}
