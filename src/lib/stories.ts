export type Story = { slug: string; title: string; line: string; tone: string };
/** Newest first. Each one is a page in src/routes/writing/. */
export const stories: Story[] = [
	{
		slug: 'a-runtime-inside-a-runtime',
		title: 'A runtime inside a runtime',
		line: 'One missing setting crashed our Rust service, and the crash hid the reason.',
		tone: 'var(--sage-200)'
	},
	{
		slug: 'a-limit-that-limited-nothing',
		title: 'A limit that limited nothing',
		line: 'I added a safety cap to our retry code. A reviewer saw that it could never do its job.',
		tone: 'var(--sky-200)'
	}
];
export const storyPath = (s: Story) => `/writing/${s.slug}`;
