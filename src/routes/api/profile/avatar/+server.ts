import { json } from '@sveltejs/kit';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

const ALLOWED_MIME: Record<string, string> = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp'
};

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to update your avatar.' }, { status: 401 });
	}

	const rl = checkRateLimit(`avatar:${locals.user.id}`, 12, 10 * 60 * 1000);
	if (!rl.allowed) {
		return json({ error: `Too many uploads. Try again in ${rl.retryAfterSeconds}s.` }, { status: 429 });
	}

	const contentType = request.headers.get('content-type') ?? '';

	// Option 1: Select a built-in starter avatar or clear avatar via JSON
	if (contentType.includes('application/json')) {
		let body: { avatarUrl?: string | null };
		try {
			body = await request.json();
		} catch {
			return json({ error: 'Invalid JSON body.' }, { status: 400 });
		}

		const nextUrl = body.avatarUrl?.trim() || null;
		if (nextUrl && !nextUrl.startsWith('/avatars/') && !nextUrl.startsWith('/uploads/avatars/')) {
			return json({ error: 'Avatar path must be a local preset or uploaded image.' }, { status: 400 });
		}

		await db
			.update(user)
			.set({ image: nextUrl, updatedAt: new Date() })
			.where(eq(user.id, locals.user.id));

		return json({ image: nextUrl });
	}

	// Option 2: Direct multipart image upload
	if (!contentType.includes('multipart/form-data')) {
		return json({ error: 'Upload an image file (JPG, PNG, or WebP).' }, { status: 400 });
	}

	const form = await request.formData();
	const file = form.get('file');
	if (!(file instanceof File)) {
		return json({ error: 'Missing image file.' }, { status: 400 });
	}

	const ext = ALLOWED_MIME[file.type];
	if (!ext) {
		return json({ error: 'Unsupported format. Use JPG, PNG, or WebP.' }, { status: 400 });
	}
	if (file.size <= 0 || file.size > MAX_BYTES) {
		return json({ error: 'Image must be under 2 MB.' }, { status: 400 });
	}

	const safeId = locals.user.id.replace(/[^a-zA-Z0-9_-]/g, '');
	const filename = `${safeId}-${Date.now()}.${ext}`;
	const uploadDir = resolve('static/uploads/avatars');
	await mkdir(uploadDir, { recursive: true });

	const buffer = Buffer.from(await file.arrayBuffer());
	await writeFile(resolve(uploadDir, filename), buffer);

	const publicPath = `/uploads/avatars/${filename}`;
	await db
		.update(user)
		.set({ image: publicPath, updatedAt: new Date() })
		.where(eq(user.id, locals.user.id));

	return json({ image: publicPath }, { status: 201 });
};
