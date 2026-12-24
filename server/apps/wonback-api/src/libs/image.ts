import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buffer } from 'node:stream/consumers';
import { BadRequestException } from '@nestjs/common';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import { getUploadDir } from './config.js';
import { Message } from './enums/common.enum.js';
import type { ImageTarget } from './enums/image.enum.js';

const SIGNATURES = [
	{ ext: 'png', bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
	{ ext: 'jpg', bytes: Buffer.from([0xff, 0xd8, 0xff]) },
];

/** Decides by the first bytes: the file name and type sent by the client can say anything. */
export const getImageExt = (content: Buffer): string | null =>
	SIGNATURES.find(({ bytes }) => content.subarray(0, bytes.length).equals(bytes))?.ext ?? null;

/** Saves a public image under a random name and returns its path, `uploads/member/<uuid>.png`. */
export const saveImage = async (file: FileUpload, target: ImageTarget): Promise<string> => {
	const content = await buffer(file.createReadStream()).catch(() => {
		// The stream fails when the file is over the size limit.
		throw new BadRequestException(Message.UPLOAD_FAILED);
	});
	const ext = getImageExt(content);
	if (!ext) throw new BadRequestException(Message.PROVIDE_ALLOWED_FORMAT);

	const name = `${randomUUID()}.${ext}`;
	const dir = join(getUploadDir(), target);
	await mkdir(dir, { recursive: true });
	await writeFile(join(dir, name), content);
	return `uploads/${target}/${name}`;
};
