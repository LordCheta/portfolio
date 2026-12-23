import { error } from '@sveltejs/kit';
import { bySlug, projects } from '$lib/projects';

export const entries = () => projects.map(({ slug }) => ({ slug }));

export function load({ params }) {
	const project = bySlug(params.slug);
	if (!project) error(404, 'No such game');
	const i = projects.indexOf(project);
	return { project, next: projects[(i + 1) % projects.length] };
}
