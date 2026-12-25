import { PrivacyConsentType } from './enums/privacy-consent.enum.js';

/** Starts with something other than a space. */
export const NOT_BLANK = /^\S/;
/** Letters of any language, numbers, `_` and `-`. */
export const NICK_PATTERN = /^[\p{L}\p{N}_-]{3,20}$/u;
/** bcrypt ignores everything after 72 bytes. */
export const PASSWORD_BYTES = [8, 72] as const;
export const PHONE_PATTERN = /^01[016789]\d{7,8}$/;

/** `010-1234-5678` and `01012345678` are the same number. */
export const toPhoneDigits = (value: unknown): unknown =>
	typeof value === 'string' ? value.replace(/[\s-]/g, '') : value;

export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** What `imageUploader` returns for a profile image. An empty string removes the image. */
export const MEMBER_IMAGE_PATTERN = /^(uploads\/member\/[\w-]+\.(png|jpg))?$/;
export const getUploadDir = (env = process.env): string => env.UPLOAD_DIR ?? 'uploads';

/** `DEMO_MODE` of a demo that everybody on the internet can open. */
export const PUBLIC_DEMO = 'public';

/** Won. Fits a 32-bit GraphQL Int. */
export const MAX_CASE_AMOUNT = 1_000_000_000;

/** Repeated views by the same person within this time are one line in the case history. */
export const VIEW_EVENT_MINUTES = 10;

export const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;
/** Never served as static files. */
export const getEvidenceDir = (env = process.env): string => env.EVIDENCE_DIR ?? 'private/evidences';
/** How long a link to a private file works. */
export const FILE_LINK_SECONDS = 5 * 60;

/** A long document can take a while. */
export const AI_TIMEOUT_MS = 60_000;
/** Keeps the cost of one account within limits. */
export const AI_REQUESTS_PER_DAY = 30;
/** Korean registration numbers of residents and foreigners: they must not leave the server. */
export const ID_NUMBER_PATTERN = /\d{6}\s?-?\s?[1-8]\d{6}/;

export const MAX_STORY_LENGTH = 5000;
export const MAX_MESSAGE_LENGTH = 2000;
/** A request without an answer ends after this time. */
export const CONSULTATION_EXPIRE_DAYS = 14;
/** Fonts for the PDF. The server starts from the `server` folder. */
export const FONT_DIR = 'assets/fonts';

/** Raise a version when its consent text changes. Members are then asked again and the old record stays. */
export const CONSENT_VERSIONS: Record<PrivacyConsentType, string> = {
	[PrivacyConsentType.SERVICE]: '1.0',
	[PrivacyConsentType.AI_OVERSEAS_TRANSFER]: '1.0',
};

/** Days before a limitation date on which a worker is reminded. */
export const DEADLINE_REMINDER_DAYS = [90, 30, 7];
/** A shift without an end is probably forgotten after this time. */
export const OPEN_SHIFT_REMINDER_HOURS = 12;

/** A clock-out by mistake can be taken back within this time. Later it is a correction and stays in the history. */
export const CLOCK_OUT_UNDO_MINUTES = 5;

export const availableArticleSorts = ['createdAt', 'articleLikes'];
export const MAX_ARTICLE_LENGTH = 5000;
export const MAX_COMMENT_LENGTH = 1000;

/** Public statistics leave out smaller groups, so that nobody can be recognized. */
export const STATS_MINIMUM = 5;
