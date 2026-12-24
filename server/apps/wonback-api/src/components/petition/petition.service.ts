import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FILE_LINK_SECONDS, ID_NUMBER_PATTERN, MAX_STORY_LENGTH } from '../../libs/config.js';
import type { Case } from '../../libs/dto/case/case.js';
import { SignedUrl } from '../../libs/dto/evidence/evidence.js';
import { Petition } from '../../libs/dto/petition/petition.js';
import {
	PetitionConfirmInput,
	PetitionInput,
	PetitionReviewInput,
	PetitionUpdate,
} from '../../libs/dto/petition/petition.input.js';
import type { WageCalculation } from '../../libs/dto/wage-calculation/wage-calculation.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';
import { Language, Message } from '../../libs/enums/common.enum.js';
import { AgentType } from '../../libs/enums/agent.enum.js';
import { ConsentScope } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { PetitionStatus } from '../../libs/enums/petition.enum.js';
import { createFileLink, type FileLink, isValidFileLink } from '../../libs/file-link.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { AgentService } from '../agent/agent.service.js';
import { AiService } from '../ai/ai.service.js';
import { readTranslation, translationOf } from '../ai/translate.js';
import { ACTIVE_STATUSES } from '../case/case-status.js';
import { agentOf, CaseAccessService, type Viewer } from '../case/case-access.service.js';
import { CaseEventService } from '../case/case-event.service.js';
import { CaseService } from '../case/case.service.js';
import { MemberService } from '../member/member.service.js';
import { WageCalculationService } from '../wage-calculation/wage-calculation.service.js';
import { WorkplaceService } from '../workplace/workplace.service.js';
import { createPetitionPdf } from './petition-pdf.js';

const { DRAFT, CONFIRMED } = PetitionStatus;

/** A story in Korean needs no second text. */
export const koreanTextOf = (petition: Pick<Petition, 'petitionLanguage' | 'petitionStory' | 'petitionContentKo'>) =>
	(petition.petitionLanguage === Language.KO ? petition.petitionStory : (petition.petitionContentKo ?? '')).trim();

@Injectable()
export class PetitionService {
	private readonly secret: string;

	constructor(
		@InjectModel('Petition') private readonly petitionModel: Model<Petition>,
		private readonly caseService: CaseService,
		private readonly caseEventService: CaseEventService,
		private readonly calculationService: WageCalculationService,
		private readonly workplaceService: WorkplaceService,
		private readonly memberService: MemberService,
		private readonly aiService: AiService,
		private readonly agentService: AgentService,
		private readonly caseAccessService: CaseAccessService,
		config: ConfigService,
	) {
		this.secret = config.getOrThrow<string>('SECRET_TOKEN');
	}

	public async createPetition(memberId: Types.ObjectId, input: PetitionInput): Promise<Petition> {
		const { _id: caseId } = await this.findOpenCase(memberId, input.caseId);
		await this.findCalculation(caseId);
		try {
			return (await this.petitionModel.create(Object.assign({}, input, { memberId, caseId }))).toObject();
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.DRAFT_EXISTS);
			throw err;
		}
	}

	public async updatePetition(memberId: Types.ObjectId, input: PetitionUpdate): Promise<Petition> {
		const { _id, petitionVersion, ...fields } = input;
		const draft = await this.findDraft(memberId, _id);
		if (petitionVersion !== undefined && petitionVersion !== draft.__v) {
			throw new ConflictException(Message.CHANGED_MEANWHILE);
		}
		const changes = Object.entries(fields).filter(([, value]) => value !== undefined);
		const isChanged = changes.some(([key, value]) => value !== draft[key as keyof typeof fields]);
		// It no longer shows what the Korean text says.
		return await this.saveDraft(draft, isChanged ? { ...fields, petitionBackTranslation: null } : fields);
	}

	/**
	 * Two separate requests: the second one gets only the Korean text, so a mistake of the first one
	 * becomes visible to a worker who does not read Korean.
	 */
	public async translatePetition(memberId: Types.ObjectId, petitionId: Types.ObjectId): Promise<Petition> {
		const draft = await this.findDraft(memberId, petitionId);
		const { petitionStory, petitionLanguage } = draft;
		if (petitionLanguage === Language.KO || !petitionStory.trim()) {
			throw new BadRequestException(Message.NOTHING_TO_TRANSLATE);
		}
		if (ID_NUMBER_PATTERN.test(petitionStory)) throw new BadRequestException(Message.HIDE_ID_NUMBER);
		const translate = async (text: string, to: Language, from: Language): Promise<string> => {
			const answer = await this.aiService.ask(memberId, 'PETITION', () => translationOf(text, to, from));
			return readTranslation(answer, MAX_STORY_LENGTH);
		};
		const petitionContentKo = await translate(petitionStory, Language.KO, petitionLanguage);
		const petitionBackTranslation = await translate(petitionContentKo, petitionLanguage, Language.KO);
		return await this.saveDraft(draft, { petitionContentKo, petitionBackTranslation });
	}

	/** From here on nothing in the document changes: neither its text, nor its amounts, nor its names. */
	public async confirmPetition(memberId: Types.ObjectId, input: PetitionConfirmInput): Promise<Petition> {
		const draft = await this.findDraft(memberId, input._id);
		// A specialist may have changed the text after the preview.
		if (draft.__v !== input.petitionVersion) throw new ConflictException(Message.CHANGED_MEANWHILE);
		if (!koreanTextOf(draft)) throw new BadRequestException(Message.KOREAN_TEXT_REQUIRED);
		const found = await this.findOpenCase(memberId, draft.caseId);
		const { calcVersion } = await this.findCalculation(draft.caseId);
		if (calcVersion !== input.calcVersion) throw new ConflictException(Message.CALCULATION_CHANGED);

		const confirmed = await this.saveDraft(draft, {
			...(await this.getNames(memberId, found)),
			calcVersion,
			petitionStatus: CONFIRMED,
			confirmedAt: new Date(),
		});
		const eventType = CaseEventType.PETITION_CONFIRMED;
		await this.caseEventService.record({
			caseId: draft.caseId,
			actorId: memberId,
			eventType,
			eventRefId: draft._id,
		});
		return confirmed;
	}

	/** Newest first. */
	public async getPetitions(viewer: Viewer, caseId: Types.ObjectId): Promise<Petition[]> {
		await this.caseAccessService.findFor(viewer, caseId, ConsentScope.PETITION);
		return await this.petitionModel.find({ caseId }).sort({ createdAt: -1 }).lean<Petition[]>().exec();
	}

	public async getPetitionPdf(viewer: Viewer, petitionId: Types.ObjectId): Promise<SignedUrl> {
		const { _id } = await this.findFor(viewer, petitionId);
		const expiresAt = new Date(Date.now() + FILE_LINK_SECONDS * 1000);
		const viewerId = viewer.memberType === MemberType.AGENT ? String(viewer._id) : undefined;
		return { url: createFileLink(this.secret, 'petitions', String(_id), expiresAt, viewerId), expiresAt };
	}

	/** Used by the link, so there is no token here: the signature is the permission of the owner. */
	public async openByLink(link: FileLink): Promise<Buffer> {
		if (!isValidFileLink(this.secret, 'petitions', link, new Date())) {
			throw new NotFoundException(Message.LINK_EXPIRED);
		}
		// The consent may have ended since the link was made.
		if (link.viewer) await this.findFor(agentOf(link.viewer), new Types.ObjectId(link.id));
		const petition = await this.petitionModel.findById(link.id).lean<Petition>().exec();
		if (!petition) throw new NotFoundException(Message.NO_DATA_FOUND);
		const { memberId, caseId, calcVersion } = petition;
		const calculation = await this.findCalculation(caseId, calcVersion);
		if (petition.petitionStatus === CONFIRMED) return await createPetitionPdf(petition, calculation);

		const names = await this.getNames(memberId, await this.caseService.findMine(memberId, caseId));
		return await createPetitionPdf(Object.assign(petition, names), calculation);
	}

	/**
	 * A labour attorney or a lawyer may correct the Korean text of a draft. The own words of the worker stay
	 * untouched, and only the worker can confirm the document.
	 */
	public async reviewPetition(agent: Viewer, { _id, petitionContentKo }: PetitionReviewInput): Promise<Petition> {
		const { agentType } = await this.agentService.checkVerified(agent._id);
		if (agentType === AgentType.SUPPORT_CENTER) throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);
		const draft = await this.findFor(agent, new Types.ObjectId(_id));
		if (draft.petitionStatus !== DRAFT) throw new ConflictException(Message.PETITION_IS_CONFIRMED);
		if (draft.petitionLanguage === Language.KO) throw new BadRequestException(Message.KOREAN_STORY_IS_OWN_TEXT);
		return await this.saveDraft(draft, { petitionContentKo, petitionBackTranslation: null });
	}

	/** Someone else's document gives the same answer as an unknown id. */
	public async findMine(memberId: Types.ObjectId, petitionId: Types.ObjectId | string): Promise<Petition> {
		const petition = await this.petitionModel.findOne({ _id: petitionId, memberId }).lean<Petition>().exec();
		if (!petition) throw new NotFoundException(Message.NO_DATA_FOUND);
		// A removed case takes its documents with it.
		await this.caseService.findMine(memberId, petition.caseId);
		return petition;
	}

	private async findFor(viewer: Viewer, petitionId: Types.ObjectId): Promise<Petition> {
		if (viewer.memberType !== MemberType.AGENT) return await this.findMine(viewer._id, petitionId);
		const petition = await this.petitionModel.findById(petitionId).lean<Petition>().exec();
		if (!petition) throw new NotFoundException(Message.NO_DATA_FOUND);
		await this.caseAccessService.findFor(viewer, petition.caseId, ConsentScope.PETITION);
		return petition;
	}

	public async findDraft(memberId: Types.ObjectId, petitionId: Types.ObjectId | string): Promise<Petition> {
		const petition = await this.findMine(memberId, petitionId);
		if (petition.petitionStatus !== DRAFT) throw new ConflictException(Message.PETITION_IS_CONFIRMED);
		return petition;
	}

	/** Every change goes through here, so only an unchanged draft can be written. */
	public async saveDraft({ _id, __v }: Petition, fields: Partial<Petition>): Promise<Petition> {
		const saved = await this.petitionModel
			.findOneAndUpdate(
				{ _id, __v, petitionStatus: DRAFT },
				{ $set: fields, $inc: { __v: 1 } },
				{ returnDocument: 'after' },
			)
			.lean<Petition>()
			.exec();
		if (!saved) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return saved;
	}

	private async findOpenCase(memberId: Types.ObjectId, caseId: Types.ObjectId | string): Promise<Case> {
		const found = await this.caseService.findMine(memberId, caseId);
		if (!ACTIVE_STATUSES.includes(found.caseStatus)) throw new ConflictException(Message.WRONG_CASE_STATUS);
		return found;
	}

	private async findCalculation(caseId: Types.ObjectId, version: number | null = null): Promise<WageCalculation> {
		const calculation =
			version === null
				? await this.calculationService.findLatest(caseId)
				: await this.calculationService.findVersion(caseId, version);
		if (!calculation) throw new BadRequestException(Message.CALCULATION_REQUIRED);
		return calculation;
	}

	private async getNames(memberId: Types.ObjectId, { workplaceId }: Case) {
		const [member, workplace] = await Promise.all([
			this.memberService.getMember(memberId, memberId),
			this.workplaceService.findMine(memberId, workplaceId),
		]);
		return {
			petitionWriter: member.memberFullName || member.memberNick,
			petitionWorkplace: workplace.workplaceName,
		};
	}
}
