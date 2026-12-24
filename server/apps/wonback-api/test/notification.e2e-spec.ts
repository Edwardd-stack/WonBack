import { getModelToken } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import type { Notification } from './../src/libs/dto/notification/notification.js';
import { NotificationGroup, NotificationType } from './../src/libs/enums/notification.enum.js';
import { notify } from './../src/libs/notify.js';
import { codeOf, startApi } from './api.js';

const FIELDS = `_id notificationType notificationStatus notificationGroup notificationRefId notificationDate`;
const LIST = `query ($input: NotificationsInquiry!) {
	getNotifications(input: $input) { list { ${FIELDS} } metaCounter { total } }
}`;
const COUNT = `{ getUnreadNotificationCount }`;
const READ = `mutation ($id: String!) { readNotification(notificationId: $id) { ${FIELDS} } }`;
const READ_ALL = `mutation { readAllNotifications }`;

describe('notifications (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let model: Model<Notification>;
	let me: { _id: string; accessToken: string };
	let other: { _id: string; accessToken: string };
	let nick = 0;

	const event = (recipient = me, extra: object = {}) => ({
		recipientId: new Types.ObjectId(recipient._id),
		notificationType: NotificationType.DEADLINE,
		notificationGroup: NotificationGroup.CASE,
		notificationRefId: new Types.ObjectId(),
		notificationDate: '2029-04-10',
		...extra,
	});
	const list = async (search: object = {}, as = me) =>
		(await api.gql(LIST, { input: { page: 1, limit: 10, search } }, as.accessToken)).data?.getNotifications;
	const count = async (as = me) => (await api.gql(COUNT, {}, as.accessToken)).data?.getUnreadNotificationCount;

	beforeAll(async () => {
		api = await startApi();
		model = api.app.get<Model<Notification>>(getModelToken('Notification'));
	});
	beforeEach(async () => {
		me = await api.signup(`worker${++nick}`);
		other = await api.signup(`worker${++nick}`);
	});
	afterAll(() => api.app.close());

	it('are listed and counted for their recipient only', async () => {
		const [mine, theirs] = [event(), event(other)];
		await notify(model, [mine, theirs]);
		expect(await list()).toEqual({
			list: [
				{
					_id: expect.any(String),
					notificationType: 'DEADLINE',
					notificationStatus: 'WAIT',
					notificationGroup: 'CASE',
					notificationRefId: String(mine.notificationRefId),
					notificationDate: '2029-04-10',
				},
			],
			metaCounter: [{ total: 1 }],
		});
		expect(await count()).toBe(1);
	});

	it('announce the same event once, also when it is sent at the same moment', async () => {
		const same = event();
		const created = await Promise.all([notify(model, [same]), notify(model, [same]), notify(model, [same])]);
		expect(created.reduce((a, b) => a + b)).toBe(1);
		expect(await notify(model, [same, { ...same, detail: 30 }])).toBe(1);
		expect(await count()).toBe(2);
	});

	it('stay read when the same event is sent again', async () => {
		const same = event();
		await notify(model, [same]);
		const [{ _id }] = (await list()).list;
		const read = await api.gql(READ, { id: _id }, me.accessToken);
		expect(read.data?.readNotification.notificationStatus).toBe('READ');
		await notify(model, [same]);
		expect(await count()).toBe(0);
		expect((await list({ notificationStatus: 'WAIT' })).list).toEqual([]);
		expect((await list({ notificationStatus: 'READ' })).list).toHaveLength(1);
	});

	it('can all be read at once, without touching those of others', async () => {
		await notify(model, [event(), event(), event(other)]);
		expect((await api.gql(READ_ALL, {}, me.accessToken)).data?.readAllNotifications).toBe(2);
		expect((await api.gql(READ_ALL, {}, me.accessToken)).data?.readAllNotifications).toBe(0);
		expect(await count()).toBe(0);
		expect(await count(other)).toBe(1);
	});

	it('are closed to everyone else', async () => {
		await notify(model, [event()]);
		const [{ _id }] = (await list()).list;
		expect(codeOf(await api.gql(READ, { id: _id }, other.accessToken))).toBe('NOT_FOUND');
		expect(await count()).toBe(1);
		for (const query of [COUNT, READ_ALL]) expect(codeOf(await api.gql(query))).toBe('UNAUTHENTICATED');
	});
});
