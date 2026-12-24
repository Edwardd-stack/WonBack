/** Letters of any language, numbers, `_` and `-`. */
export const NICK_PATTERN = /^[\p{L}\p{N}_-]{3,20}$/u;
/** bcrypt ignores everything after 72 bytes. */
export const PASSWORD_BYTES = [8, 72] as const;
export const PHONE_PATTERN = /^01[016789]\d{7,8}$/;

/** `010-1234-5678` and `01012345678` are the same number. */
export const toPhoneDigits = (value: unknown): unknown =>
	typeof value === 'string' ? value.replace(/[\s-]/g, '') : value;
