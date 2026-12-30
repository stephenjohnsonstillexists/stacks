export interface CategoryGroup {
	id: string;
	label: string;
	slugs: string[];
}

export const QUICK_CATEGORY_SLUGS = [
	'tools',
	'utilities',
	'homelab',
	'linux-distros',
	'ai-models',
	'text-editors',
	'terminals',
	'networking'
];

export const CATEGORY_GROUPS: CategoryGroup[] = [
	{
		id: 'ai',
		label: 'AI & Intelligence',
		slugs: ['ai-models', 'agents', 'local-inference', 'voice-media']
	},
	{
		id: 'systems',
		label: 'Systems & Infrastructure',
		slugs: [
			'homelab',
			'linux-distros',
			'networking',
			'security',
			'containers',
			'monitoring',
			'storage-backups'
		]
	},
	{
		id: 'dev',
		label: 'Developer & Desktop',
		slugs: [
			'text-editors',
			'terminals',
			'desktop-linux',
			'tiny-tools',
			'devops-git',
			'databases',
			'browsers'
		]
	},
	{
		id: 'apps',
		label: 'Tools, Utilities & Media',
		slugs: [
			'tools',
			'utilities',
			'media-streaming',
			'knowledge-notes',
			'automation',
			'crypto-tools'
		]
	}
];
