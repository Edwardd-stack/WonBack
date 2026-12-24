import { Controller, Get, Header, Param, Query, StreamableFile } from '@nestjs/common';
import { EvidenceService } from './evidence.service.js';

@Controller('evidences')
export class EvidenceController {
	constructor(private readonly evidenceService: EvidenceService) {}

	/** Opened by the browser, which cannot send a token here. The short-lived signature takes its place. */
	@Get(':evidenceId/file')
	@Header('Cache-Control', 'private, no-store')
	@Header('Referrer-Policy', 'no-referrer')
	@Header('X-Content-Type-Options', 'nosniff')
	public async openEvidence(
		@Param('evidenceId') evidenceId: string,
		@Query('expires') expires: unknown,
		@Query('signature') signature: unknown,
		@Query('viewer') viewer?: unknown,
	): Promise<StreamableFile> {
		const { content, mime } = await this.evidenceService.openByLink({ id: evidenceId, expires, signature, viewer });
		return new StreamableFile(content, { type: mime, disposition: 'inline', length: content.length });
	}
}
