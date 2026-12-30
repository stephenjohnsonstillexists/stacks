import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { getProfileByUsername } from '$lib/server/profiles';
import { getRankedStacks, isValidMetric, isValidWindow } from '$lib/server/rankings';
import { getToolEcosystem, searchTools } from '$lib/server/search';
import type { RequestHandler } from './$types';

const MCP_TOOLS = [
	{
		name: 'search_tools',
		description:
			'Search Stacks tools by keyword, OS platform (linux, macos, windows, android, ios, docker, freebsd, web), hardware profile (apple-silicon, nvidia, amd, intel, arm, low-ram), category slug, or co-usage with another tool slug.',
		inputSchema: {
			type: 'object',
			properties: {
				query: { type: 'string', description: 'Free-text search query (e.g. "local llm", "backup")' },
				platform: { type: 'string', description: 'OS or platform id (linux, macos, windows, android, ios, docker, freebsd, web)' },
				hardware: { type: 'string', description: 'Hardware profile (apple-silicon, nvidia, amd, intel, arm, low-ram)' },
				category: { type: 'string', description: 'Category slug (e.g. homelab, containers, virtual-machines, local-inference)' },
				used_by_builders_running: { type: 'string', description: 'Optional tool slug to find tools used by builders who also run that tool (e.g. "hyprland")' },
				limit: { type: 'number', description: 'Max results (1-50, default 15)' }
			}
		}
	},
	{
		name: 'get_tool_ecosystem',
		description:
			'Get full ecosystem data for a tool slug: direct upstream source URL, creator credit, alternatives with reasons, Stacks containing it, hardware notes, and auditable install artifacts.',
		inputSchema: {
			type: 'object',
			properties: {
				slug: { type: 'string', description: 'Tool slug (e.g. "ollama", "caddy", "hyprland")' }
			},
			required: ['slug']
		}
	},
	{
		name: 'list_ranked_stacks',
		description:
			'List top ranked purpose-built Stacks by metric (trending, popular, downloaded, loved, recommended) and time window (24h, 1w, 2w, 1m, 3m, 6m, 1y, all).',
		inputSchema: {
			type: 'object',
			properties: {
				metric: { type: 'string', description: 'trending | popular | downloaded | loved | recommended' },
				window: { type: 'string', description: '24h | 1w | 2w | 1m | 3m | 6m | 1y | all' },
				limit: { type: 'number', description: 'Max stacks (1-20, default 10)' }
			}
		}
	},
	{
		name: 'get_builder_stack',
		description:
			'Fetch a public builder profile ("The Stack") by username, including their hardware profile, running tools, and stacks.',
		inputSchema: {
			type: 'object',
			properties: {
				username: { type: 'string', description: 'Public builder handle without @ (e.g. "oslo")' }
			},
			required: ['username']
		}
	}
];

export const GET: RequestHandler = async () => {
	return json({
		name: 'stacks-mcp',
		version: '0.1.0',
		protocol: 'JSON-RPC 2.0 (Model Context Protocol)',
		endpoint: '/api/mcp',
		tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description }))
	});
};

export const POST: RequestHandler = async ({ request }) => {
	let rpc: {
		jsonrpc?: string;
		id?: string | number | null;
		method?: string;
		params?: Record<string, unknown>;
	};

	try {
		rpc = await request.json();
	} catch {
		return json(
			{ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
			{ status: 400 }
		);
	}

	const id = rpc.id ?? null;

	if (rpc.method === 'initialize') {
		return json({
			jsonrpc: '2.0',
			id,
			result: {
				protocolVersion: '2025-03-26',
				serverInfo: { name: 'stacks-mcp', version: '0.1.0' },
				capabilities: { tools: {} }
			}
		});
	}

	if (rpc.method === 'tools/list') {
		return json({
			jsonrpc: '2.0',
			id,
			result: { tools: MCP_TOOLS }
		});
	}

	if (rpc.method === 'tools/call') {
		const name = String(rpc.params?.name ?? '');
		const args = (rpc.params?.arguments ?? {}) as Record<string, unknown>;

		try {
			if (name === 'search_tools') {
				const results = await searchTools(db, {
					query: typeof args.query === 'string' ? args.query : undefined,
					platform: typeof args.platform === 'string' ? args.platform : undefined,
					hardware: typeof args.hardware === 'string' ? args.hardware : undefined,
					category: typeof args.category === 'string' ? args.category : undefined,
					usedByBuildersRunning:
						typeof args.used_by_builders_running === 'string'
							? args.used_by_builders_running
							: undefined,
					limit: typeof args.limit === 'number' ? args.limit : 15
				});
				return json({
					jsonrpc: '2.0',
					id,
					result: {
						content: [{ type: 'text', text: JSON.stringify({ count: results.length, results }, null, 2) }]
					}
				});
			}

			if (name === 'get_tool_ecosystem') {
				const slug = typeof args.slug === 'string' ? args.slug.trim() : '';
				const eco = slug ? await getToolEcosystem(db, slug) : null;
				if (!eco) {
					return json({
						jsonrpc: '2.0',
						id,
						result: {
							isError: true,
							content: [{ type: 'text', text: `Tool not found: ${slug}` }]
						}
					});
				}
				return json({
					jsonrpc: '2.0',
					id,
					result: {
						content: [{ type: 'text', text: JSON.stringify(eco, null, 2) }]
					}
				});
			}

			if (name === 'list_ranked_stacks') {
				const metricRaw = typeof args.metric === 'string' ? args.metric : 'trending';
				const windowRaw = typeof args.window === 'string' ? args.window : 'all';
				const limit = typeof args.limit === 'number' ? Math.min(20, Math.max(1, args.limit)) : 10;
				const ranked = await getRankedStacks(db, {
					metric: isValidMetric(metricRaw) ? metricRaw : 'trending',
					window: isValidWindow(windowRaw) ? windowRaw : 'all',
					limit
				});
				return json({
					jsonrpc: '2.0',
					id,
					result: {
						content: [{ type: 'text', text: JSON.stringify({ count: ranked.length, stacks: ranked }, null, 2) }]
					}
				});
			}

			if (name === 'get_builder_stack') {
				const username = typeof args.username === 'string' ? args.username.replace(/^@/, '').trim() : '';
				const profile = username ? await getProfileByUsername(db, username, null) : null;
				if (!profile) {
					return json({
						jsonrpc: '2.0',
						id,
						result: {
							isError: true,
							content: [{ type: 'text', text: `Public builder stack not found: ${username}` }]
						}
					});
				}
				return json({
					jsonrpc: '2.0',
					id,
					result: {
						content: [{ type: 'text', text: JSON.stringify(profile, null, 2) }]
					}
				});
			}

			return json({
				jsonrpc: '2.0',
				id,
				error: { code: -32601, message: `Unknown tool: ${name}` }
			});
		} catch (err) {
			return json({
				jsonrpc: '2.0',
				id,
				error: {
					code: -32603,
					message: err instanceof Error ? err.message : 'Internal server error'
				}
			});
		}
	}

	return json({
		jsonrpc: '2.0',
		id,
		error: { code: -32601, message: `Method not found: ${rpc.method ?? ''}` }
	});
};
