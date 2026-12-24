import { BadRequestException } from '@nestjs/common';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import { buffer } from 'node:stream/consumers';
import { Message } from './enums/common.enum.js';

const FILE_TYPES = [
	{ ext: 'png', mime: 'image/png', bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
	{ ext: 'jpg', mime: 'image/jpeg', bytes: Buffer.from([0xff, 0xd8, 0xff]) },
	{ ext: 'pdf', mime: 'application/pdf', bytes: Buffer.from('%PDF-') },
] as const;

/** Decides by the first bytes: the file name and type sent by the client can say anything. */
export const detectFileType = (content: Buffer): { ext: string; mime: string } | null => {
	const type = FILE_TYPES.find(({ bytes }) => content.subarray(0, bytes.length).equals(bytes));
	return type ? { ext: type.ext, mime: type.mime } : null;
};

export const readUpload = async (file: FileUpload, maxBytes: number): Promise<Buffer> => {
	const content = await buffer(file.createReadStream()).catch(() => null);
	// null: the stream failed, for example over the limit of the upload middleware.
	if (!content || content.length > maxBytes) throw new BadRequestException(Message.UPLOAD_FAILED);
	return content;
};
