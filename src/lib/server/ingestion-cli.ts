import { db } from './db';
import { runIngestionPipeline, type SourceOrigin } from './ingestion';

const arg = process.argv.find((a) => a.startsWith('--sources='));
const valid: SourceOrigin[] = ['github', 'hackernews', 'reddit', 'distrowatch', 'x'];
const requested = arg
	? (arg
			.replace('--sources=', '')
			.split(',')
			.filter((s): s is SourceOrigin => valid.includes(s as SourceOrigin)))
	: valid;

console.log(`Running Stacks ingestion for sources: ${requested.join(', ')}...`);

runIngestionPipeline(db, requested)
	.then((result) => {
		console.log('Ingestion complete:', JSON.stringify(result, null, 2));
		process.exit(0);
	})
	.catch((err) => {
		console.error('Ingestion failed:', err);
		process.exit(1);
	});
