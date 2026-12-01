import Handlebars from 'handlebars';
import { getArticles } from './fetchLedger';
import { updateReadmeSection } from './utils';

const posts = await getArticles();
const template = await Bun.file('./article.hbs').text();
const html = Handlebars.compile(template)({ posts });
updateReadmeSection('<!-- ARTICLES:START -->', '<!-- ARTICLES:END -->', html);
console.log(`README updated with ${posts.length} curated article(s).`);
