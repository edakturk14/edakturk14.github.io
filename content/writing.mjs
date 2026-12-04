import {items} from './gallery.mjs';
import {readFileSync} from 'node:fs';

// Published source metadata, not runtime feeds. Dates on the original nine
// portfolio entries remain authoritative for those entries.
// Additional titles, dates and bylines checked against the publication archives:
// https://edatweets.substack.com/feed (and the linked publication archive)
// https://paragraph.com/api/blogs/rss/%40edatweets
// https://eda.hashnode.dev/rss.xml and https://eda.hashnode.dev/archive
// Personal essays can use Life; other mixed-topic posts may remain uncategorized.
export const subscriptionURL = 'https://edatweets.substack.com/subscribe';
export const featuredIDs = ['chatgpt-question', 'jev', 'grok-bot', 'free-hat'];
const cryptoIDs = new Set(['intents-guide', 'hyperlane-guide', 'defi-gho', 'zk-guide']);
const aiIDs = new Set(['chatgpt-question', 'jev']);
export const originalWriting = items.filter(item => item.section === 'writing').map(item => ({
  ...item,
  url: item.links[0][1],
  platform: item.links[0][1].includes('substack.com') ? 'Substack' : 'Paragraph',
  category: aiIDs.has(item.id) || cryptoIDs.has(item.id) ? 'Technical explainer' : 'Marketing & growth',
  topic: aiIDs.has(item.id) ? 'AI' : cryptoIDs.has(item.id) ? 'Crypto' : null,
}));
export const featuredWriting = featuredIDs.map(id => originalWriting.find(item => item.id === id));
export const additionalWriting = JSON.parse(readFileSync(new URL('./writing-posts.json', import.meta.url), 'utf8'));
export const archiveWriting = [...originalWriting.filter(item => !featuredIDs.includes(item.id)), ...additionalWriting]
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function writingFilter(item) {
  if (item.category === 'Life') return 'life';
  if (item.category === 'Marketing & growth') return 'marketing';
  if (item.category === 'Technical explainer') return item.topic === 'AI' ? 'ai' : 'crypto';
  return 'all';
}
