// Makes static/share/*.jpg, the 1200x630 pictures shown when a page is shared.
// Run `npm run cards` after changing a game's title, picture or the bridge scene.
// Needs a build and Google Chrome; set CHROME if it lives somewhere unusual.
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BUILD = 'build';
const OUT = 'static/share';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' };

// The real pages, stripped down to a title and a picture.
const COMMON = `*{animation:none!important;transition:none!important}
	::-webkit-scrollbar,.skip,header nav,header button,footer,main~svg{display:none!important}
	body{overflow:hidden!important} header{position:relative!important;height:92px!important;
	padding:0 64px!important;font-size:27px!important;background:none!important;backdrop-filter:none!important}
	header::after{display:none!important} header svg{height:56px!important}
	.name span{display:inline!important}`;
const GAME = `${COMMON} #real,.next,.game{display:none!important}
	.stage{height:630px!important;margin-top:-92px!important;padding:92px 64px 0!important;
	background:none!important}
	.top{height:500px!important;align-items:center!important;gap:48px!important}
	h1{font-size:88px!important} .hook{font-size:36px!important;line-height:1.3!important}
	.pic{display:block!important;width:470px!important;height:294px!important}`;
const BRIDGE = `${COMMON} main>:not(.hero),.water{display:none!important}
	.hero{min-height:0!important;height:538px!important} .title{padding:0 64px!important;max-width:none!important}
	h1{font-size:76px!important} .title p{font-size:30px!important;max-width:none!important}
	.intro{display:block!important} .intro h1{font-size:58px!important} .title p{display:none!important} .scene{margin-top:0!important}`;
const cardCss = (name) => (name === 'home' || name === 'union-bridge' ? BRIDGE : GAME);

const server = createServer(async (req, res) => {
	const url = new URL(req.url, 'http://x');
	const path = normalize(decodeURIComponent(url.pathname));
	const file = join(BUILD, path === '/' ? 'index.html' : extname(path) ? path : `${path}.html`);
	try {
		let body = await readFile(file);
		const type = TYPES[extname(file)] ?? (file.endsWith('.html') ? 'text/html' : undefined);
		if (type) res.setHeader('Content-Type', type);
		const card = url.searchParams.get('card');
		if (card) {
			let html = body.toString().replace('</head>', `<style>${cardCss(card)}</style></head>`);
			// The home picture says what I do, in fewer words than the page.
			if (card === 'home')
				html = html.replace(
					/(<h1[^>]*>[^<]*<\/h1>\s*<p[^>]*>)[\s\S]*?<\/p>/,
					'$1Backend and protocol engineer. Play my CV.</p>'
				);
			// Without its scripts the page stays exactly as styled here.
			body = html.replace(/<script(?![^>]*json)[\s\S]*?<\/script>/g, '');
		}
		res.end(body);
	} catch {
		res.writeHead(404).end();
	}
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const base = `http://127.0.0.1:${server.address().port}`;
const temp = await mkdtemp(join(tmpdir(), 'cards-'));
await mkdir(OUT, { recursive: true });

async function shoot(name) {
	const png = join(temp, `${name}.png`);
	const page = name === 'home' ? '/' : `/play/${name}`;
	await run(CHROME, [
		'--headless',
		'--disable-gpu',
		'--hide-scrollbars',
		`--user-data-dir=${join(temp, name)}`,
		'--window-size=1200,630',
		'--virtual-time-budget=3000',
		`--screenshot=${png}`,
		`${base}${page}?card=${name}`
	]);
	await run('sips', [
		'-s',
		'format',
		'jpeg',
		'-s',
		'formatOptions',
		'82',
		png,
		'--out',
		join(OUT, `${name}.jpg`)
	]);
	console.log('made', name);
}

try {
	const games = (await readdir(join(BUILD, 'play')))
		.filter((f) => f.endsWith('.html'))
		.map((f) => f.slice(0, -5));
	const names = ['home', ...games];
	// Three at a time: each one starts a Chrome.
	const next = async () => {
		for (let n = names.shift(); n; n = names.shift()) await shoot(n);
	};
	await Promise.all([next(), next(), next()]);
} finally {
	server.close();
	await rm(temp, { recursive: true, force: true });
}
