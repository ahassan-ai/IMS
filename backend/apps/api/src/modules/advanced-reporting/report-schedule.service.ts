import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReportSchedule } from './entities/report-schedule.entity';
import { ReportDefinition } from './entities/report-definition.entity';
import { CreateReportScheduleDto, UpdateReportScheduleDto } from './dto/report.dto';
import { ReportGenerationService } from './report-generation.service';
import { ReportDeliveryService } from './report-delivery.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class ReportScheduleService {
  private readonly logger = new Logger(ReportScheduleService.name);

  constructor(
    @InjectRepository(ReportSchedule)
    private scheduleRepo: Repository<ReportSchedule>,
    @InjectRepository(ReportDefinition)
    private defRepo: Repository<ReportDefinition>,
    private generationService: ReportGenerationService,
    private deliveryService: ReportDeliveryService,
    private auditTrailService: AuditTrailService,
  ) {}

  async createSchedule(dto: CreateReportScheduleDto, userId: string): Promise<ReportSchedule> {
    const def = await this.defRepo.findOne({ where: { id: dto.reportDefId } });
    if (!def) throw new NotFoundException(`Report definition ${dto.reportDefId} not found`);
    const schedule = this.scheduleRepo.create({ ...dto, createdById: userId });
    return this.scheduleRepo.save(schedule) as unknown as Promise<ReportSchedule>;
  }

  async updateSchedule(id: string, dto: UpdateReportScheduleDto): Promise<ReportSchedule> {
    const schedule = await this.scheduleRepo.findOne({ where: { id }, relations: { reportDef: true } });
    if (!schedule) throw new NotFoundException(`Schedule ${id} not found`);
    Object.assign(schedule, dto);
    return this.scheduleRepo.save(schedule);
  }

  async deleteSchedule(id: string, userId?: string): Promise<void> {
    const schedule = await this.scheduleRepo.findOne({ where: { id } });
    if (!schedule) throw new NotFoundException(`Schedule ${id} not found`);
    await this.scheduleRepo.update(id, { deletedAt: new Date(), deletedBy: userId } as any);
    await this.auditTrailService.log({
      entityType: 'report_schedule',
      entityId: id,
      action: 'report_schedule.deleted',
      userId,
    });
  }

  async getSchedules(): Promise<ReportSchedule[]> {
    return this.scheduleRepo.find({ order: { createdAt: 'DESC' }, relations: { reportDef: true, createdBy: true } });
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async processSchedules(): Promise<void> {
    const schedules = await this.scheduleRepo.find({ where: { enabled: true }, relations: { reportDef: true } });
    const now = new Date();

    for (const schedule of schedules) {
      if (!this.shouldRun(schedule, now)) continue;

      this.logger.log(`Executing scheduled report: ${schedule.reportDef?.name || schedule.id}`);
      try {
        const execution = await this.generationService.generateReport(schedule.reportDefId, schedule.format);
        schedule.lastRunAt = new Date();
        await this.scheduleRepo.save(schedule);

        if (schedule.recipients?.length > 0 && execution.status === 'completed') {
          await this.deliveryService.emailReport(execution.id, schedule.recipients);
        }
      } catch (err: unknown) {
        this.logger.error(`Scheduled report failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  private shouldRun(schedule: ReportSchedule, now: Date): boolean {
    if (!schedule.cron) return false;
    const parts = schedule.cron.split(' ');
    if (parts.length !== 5) return false;

    const lastRun = schedule.lastRunAt ? new Date(schedule.lastRunAt).getTime() : 0;
    const minutes = parseInt(parts[0], 10);
    const hours = parseInt(parts[1], 10);

    if (now.getMinutes() === minutes && now.getHours() === hours && (now.getTime() - lastRun) > 60000) {
      return true;
    }
    return false;
  }
}
