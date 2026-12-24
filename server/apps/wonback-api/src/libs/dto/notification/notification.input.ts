import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsEnum, ValidateNested } from 'class-validator';
import { NotificationStatus } from '../../enums/notification.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
class NotificationSearch {
	@IfSent()
	@IsEnum(NotificationStatus)
	@Field(() => NotificationStatus, { nullable: true })
	notificationStatus?: NotificationStatus;
}

@InputType()
export class NotificationsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => NotificationSearch)
	@Field(() => NotificationSearch)
	search: NotificationSearch;
}
