import nodemailer from 'nodemailer';

/**
 * Pluggable SMTP mailer for 2FA email OTP codes.
 * Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM in .env for production.
 * When SMTP_HOST is unset in local development, logs a clean dev notice to stdout.
 */
export async function sendTwoFactorOtpEmail(params: {
	to: string;
	name: string;
	otp: string;
}): Promise<void> {
	const host = process.env.SMTP_HOST?.trim();
	const port = Number(process.env.SMTP_PORT ?? '587');
	const user = process.env.SMTP_USER?.trim();
	const pass = process.env.SMTP_PASS?.trim();
	const from = process.env.SMTP_FROM?.trim() || 'Stacks Security <no-reply@stacksapp.dev>';

	if (!host) {
		console.info(
			`[Stacks 2FA Email OTP - dev mode, SMTP_HOST unset] to=${params.to} code=${params.otp}`
		);
		return;
	}

	const transporter = nodemailer.createTransport({
		host,
		port: Number.isFinite(port) ? port : 587,
		secure: port === 465,
		...(user && pass ? { auth: { user, pass } } : {})
	});

	await transporter.sendMail({
		from,
		to: params.to,
		subject: `Your Stacks verification code: ${params.otp}`,
		text: `Hi ${params.name},\n\nYour Stacks two-factor verification code is: ${params.otp}\n\nThis code expires in 3 minutes. If you did not try to sign in, you can safely ignore this email.`
	});
}
