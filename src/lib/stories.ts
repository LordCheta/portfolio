export type Story = { slug: string; title: string; line: string };
/** Newest first. Each one is a page in src/routes/writing/. */
export const stories: Story[] = [
	{
		slug: 'a-runtime-inside-a-runtime',
		title: 'A runtime inside a runtime',
		line: 'One missing setting stopped our Rust service. The error message did not show the cause.'
	},
	{
		slug: 'a-limit-that-limited-nothing',
		title: 'A limit that had no effect',
		line: 'I added a safety limit to our retry code. A reviewer found that the limit had no effect.'
	}
];
export const storyPath = (s: Story) => `/writing/${s.slug}`;
