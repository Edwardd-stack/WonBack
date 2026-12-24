import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BadRequestException } from '@nestjs/common';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import { getUploadDir, MAX_IMAGE_BYTES } from './config.js';
import { Message } from './enums/common.enum.js';
import type { ImageTarget } from './enums/image.enum.js';
import { detectFileType, readUpload } from './upload.js';

export const getImageExt = (content: Buffer): string | null => {
	const type = detectFileType(content);
	return type?.mime.startsWith('image/') ? type.ext : null;
};

/** Saves a public image under a random name and returns its path, `uploads/member/<uuid>.png`. */
export const saveImage = async (file: FileUpload, target: ImageTarget): Promise<string> => {
	const content = await readUpload(file, MAX_IMAGE_BYTES);
	const ext = getImageExt(content);
	if (!ext) throw new BadRequestException(Message.PROVIDE_ALLOWED_FORMAT);

	const name = `${randomUUID()}.${ext}`;
	const dir = join(getUploadDir(), target);
	await mkdir(dir, { recursive: true });
	await writeFile(join(dir, name), content);
	return `uploads/${target}/${name}`;
};
