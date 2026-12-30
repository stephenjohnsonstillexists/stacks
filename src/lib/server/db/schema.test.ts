import { describe, expect, it } from 'vitest';
import { projects, signals, stacks, substacks, user, userStackEntries } from './schema';

describe('Stacks core schema', () => {
	it('defines core MVP tables', () => {
		expect(user).toBeDefined();
		expect(substacks).toBeDefined();
		expect(projects).toBeDefined();
		expect(stacks).toBeDefined();
		expect(userStackEntries).toBeDefined();
		expect(signals).toBeDefined();
	});

	it('tracks all three independent voting signal counters on projects and stacks', () => {
		expect(projects.recommendCount).toBeDefined();
		expect(projects.visibilityCount).toBeDefined();
		expect(projects.loveCount).toBeDefined();
		expect(stacks.recommendCount).toBeDefined();
		expect(stacks.visibilityCount).toBeDefined();
		expect(stacks.loveCount).toBeDefined();
	});
});
