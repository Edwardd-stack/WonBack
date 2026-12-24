import { Controller, Get, Header, Param, Query, StreamableFile } from '@nestjs/common';
import { PetitionService } from './petition.service.js';

@Controller('petitions')
export class PetitionController {
	constructor(private readonly petitionService: PetitionService) {}

	/** Like the documents of the worker: a short-lived signature instead of a token. */
	@Get(':petitionId/file')
	@Header('Cache-Control', 'private, no-store')
	@Header('Referrer-Policy', 'no-referrer')
	@Header('X-Content-Type-Options', 'nosniff')
	public async openPetition(
		@Param('petitionId') petitionId: string,
		@Query('expires') expires: unknown,
		@Query('signature') signature: unknown,
		@Query('viewer') viewer?: unknown,
	): Promise<StreamableFile> {
		const content = await this.petitionService.openByLink({ id: petitionId, expires, signature, viewer });
		return new StreamableFile(content, {
			type: 'application/pdf',
			disposition: 'inline; filename="wonback-summary.pdf"',
			length: content.length,
		});
	}
}
