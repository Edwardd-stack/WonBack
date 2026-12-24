import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Notification, Notifications } from '../../libs/dto/notification/notification.js';
import { NotificationsInquiry } from '../../libs/dto/notification/notification.input.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { NotificationService } from './notification.service.js';

@Resolver()
export class NotificationResolver {
	constructor(private readonly notificationService: NotificationService) {}

	@UseGuards(AuthGuard)
	@Query(() => Notifications, { description: 'Newest first' })
	public async getNotifications(
		@Args('input') input: NotificationsInquiry,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Notifications> {
		return await this.notificationService.getNotifications(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Query(() => Int)
	public async getUnreadNotificationCount(@AuthMember('_id') memberId: Types.ObjectId): Promise<number> {
		return await this.notificationService.getUnreadNotificationCount(memberId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Notification)
	public async readNotification(
		@Args('notificationId', { type: () => String }, ParseObjectIdPipe) notificationId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Notification> {
		return await this.notificationService.readNotification(memberId, notificationId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Int, { description: 'How many were unread' })
	public async readAllNotifications(@AuthMember('_id') memberId: Types.ObjectId): Promise<number> {
		return await this.notificationService.readAllNotifications(memberId);
	}
}
