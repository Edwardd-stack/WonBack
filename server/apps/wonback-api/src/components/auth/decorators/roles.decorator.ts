import { Reflector } from '@nestjs/core';
import type { MemberType } from '../../../libs/enums/member.enum.js';

export const Roles = Reflector.createDecorator<MemberType[]>();
