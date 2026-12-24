import { PrivacyConsentType } from './enums/privacy-consent.enum.js';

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
export const getUploadDir = (): string => process.env.UPLOAD_DIR ?? 'uploads';

/** Raise a version when its consent text changes. Members are then asked again and the old record stays. */
export const CONSENT_VERSIONS: Record<PrivacyConsentType, string> = {
	[PrivacyConsentType.SERVICE]: '1.0',
	[PrivacyConsentType.AI_OVERSEAS_TRANSFER]: '1.0',
};
