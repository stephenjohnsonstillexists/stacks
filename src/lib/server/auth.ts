import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { twoFactor } from 'better-auth/plugins';
import { building } from '$app/environment';
import { db } from './db';
import * as schema from './db/schema';
import { sendTwoFactorOtpEmail } from './email';

const secret =
	process.env.BETTER_AUTH_SECRET ??
	(building ? 'build-time-placeholder-secret-not-used-at-runtime-32chars' : undefined);

const baseURL = process.env.BETTER_AUTH_URL ?? 'http://localhost:5173';

export const auth = betterAuth({
	secret,
	baseURL,
	trustedOrigins: [
		baseURL,
		'http://localhost:5173',
		'http://127.0.0.1:5173',
		'http://192.168.8.203:5173',
		'http://100.98.188.16:5173'
	],
	database: drizzleAdapter(db, {
		provider: 'sqlite',
		schema
	}),
	emailAndPassword: {
		enabled: true
	},
	plugins: [
		twoFactor({
			issuer: 'Stacks',
			otpOptions: {
				async sendOTP({ user, otp }) {
					await sendTwoFactorOtpEmail({
						to: user.email,
						name: user.name,
						otp
					});
				}
			}
		})
	],
	user: {
		additionalFields: {
			username: {
				type: 'string',
				required: false
			},
			bio: {
				type: 'string',
				required: false
			},
			stackVisibility: {
				type: 'string',
				required: false,
				defaultValue: 'public'
			},
			role: {
				type: 'string',
				required: false,
				defaultValue: 'user'
			}
		}
	}
});
