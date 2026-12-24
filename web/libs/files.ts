export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const FILE_TYPES = 'image/jpeg,image/png,application/pdf';

/** 1258291 → `1.2MB` */
export const formatBytes = (bytes: number): string =>
	bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;

/**
 * Opens a private file by a link that works for a few minutes. The tab has to be opened first,
 * inside the click: browsers block one that is opened after waiting for an answer.
 */
export const openFile = async (getUrl: () => Promise<string | undefined>): Promise<void> => {
	const tab = window.open('', '_blank');
	if (tab) tab.opener = null;
	try {
		const url = await getUrl();
		if (!url) throw new Error('No link');
		const address = new URL(`/files/${url}`, location.origin);
		if (tab) tab.location.href = address.href;
		else location.assign(address);
	} catch (err) {
		tab?.close();
		throw err;
	}
};
