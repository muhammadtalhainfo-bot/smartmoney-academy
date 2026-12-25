const fs = require('node:fs');

const guidePath = 'app/learn/seo-data.js';
const rendererPath = 'app/learn/[slug]/page.js';
const sitemapPath = 'app/sitemap.js';
const source = fs.readFileSync(guidePath, 'utf8');
const renderer = fs.readFileSync(rendererPath, 'utf8');
const sitemap = fs.readFileSync(sitemapPath, 'utf8');
const guideChunks = source.split(/\n  },\n  \{/).filter((chunk) => /\bslug\s*:\s*'[^']+'/.test(chunk));
const slugs = guideChunks.map((chunk) => chunk.match(/\bslug\s*:\s*'([^']+)'/)?.[1]).filter(Boolean);
const slugSet = new Set(slugs);
const errors = [];

if (slugs.length === 0) errors.push('No SEO guides found.');
if (slugSet.size !== slugs.length) errors.push('Guide slugs must be unique.');
if (!renderer.includes('return SEO_PAGES.map(({ slug }) => ({ slug }))')) {
  errors.push('The guide renderer must generate static params from SEO_PAGES.');
}
if (!sitemap.includes('SEO_PAGES.map(({ slug })')) {
  errors.push('The XML sitemap must include the SEO_PAGES collection.');
}

for (const chunk of guideChunks) {
  const slug = chunk.match(/\bslug\s*:\s*'([^']+)'/)?.[1] || '(unknown)';
  for (const field of ['title', 'meta', 'intro', 'sections', 'related']) {
    if (!new RegExp('\\b' + field + '\\s*:').test(chunk)) {
      errors.push(`/${slug}: missing ${field} field.`);
    }
  }

  const examples = (chunk.match(/\["Worked example \(hypothetical\)"/g) || []).length;
  if (examples < 1) errors.push(`/${slug}: add a practical worked example.`);

  const faqCount = (chunk.match(/\["FAQ: /g) || []).length;
  if (faqCount < 2) errors.push(`/${slug}: add at least two topic-specific FAQs.`);

  const relatedMatch = chunk.match(/\brelated\s*:\s*\[([^\]]*)\]/);
  if (!relatedMatch) continue;
  const related = [...relatedMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1]);
  if (related.length < 2) errors.push(`/${slug}: link to at least two related guides.`);
  if (new Set(related).size !== related.length) errors.push(`/${slug}: related-guide links contain duplicates.`);
  for (const target of related) {
    if (target === slug) errors.push(`/${slug}: cannot link to itself as a related guide.`);
    else if (!slugSet.has(target)) errors.push(`/${slug}: related guide '${target}' does not exist.`);
  }
}


// The glossary is a browsable reference, so its visible list and metadata
// must use the real unique-term count rather than a stale aspirational count.
const glossaryPath = 'app/glossary/page.js';
const glossaryMetadataPath = 'app/glossary/layout.js';
const glossary = fs.readFileSync(glossaryPath, 'utf8');
const glossaryMetadata = fs.readFileSync(glossaryMetadataPath, 'utf8');
const glossaryTerms = glossary.split(/\r?\n/).map((line) => line.match(/^\s*\{\s*term:\s*"([^"]+)"/)).filter(Boolean).map((match) => match[1]);
if (glossaryTerms.length === 0) errors.push('No glossary terms found.');
if (new Set(glossaryTerms).size !== glossaryTerms.length) errors.push('Glossary terms must be unique; duplicates make the reference misleading.');
const glossaryCount = glossaryTerms.length;

const publicCountFiles = [
  ['app/page.js', fs.readFileSync('app/page.js', 'utf8')],
  ['app/about/page.js', fs.readFileSync('app/about/page.js', 'utf8')],
  ['app/pricing/PricingClient.js', fs.readFileSync('app/pricing/PricingClient.js', 'utf8')],
  ['app/admin/page.js', fs.readFileSync('app/admin/page.js', 'utf8')],
];
for (const [label, content] of publicCountFiles) {
  const countClaims = [...content.matchAll(/(?:GLOSSARY|Glossary|glossary)[^\n]{0,120}?(\d+)\+?\s*terms?\b/gi)]
    .map((match) => Number(match[1]));
  if (countClaims.some((count) => count !== glossaryCount)) {
    errors.push(label + ' has a glossary count inconsistent with the unique catalogue (' + glossaryCount + ').');
  }
  if (/\b97\+?\s*(?:unique\s+)?terms?\b/i.test(content)) {
    errors.push(label + ' contains the retired 97-term glossary claim.');
  }
}

if (glossaryCount !== 89) errors.push('Update the documented glossary count only after reviewing the unique catalogue; expected the audited count of 89.');
for (const [label, input] of [['app/glossary/page.js', glossary], ['app/glossary/layout.js', glossaryMetadata]]) {
  const claimedCounts = [...input.matchAll(/\b(\d+)\s*\+?\s*(?:ICT\s*&\s*SMC\s*)?(?:trading\s+)?terms?\b/gi)].map((match) => Number(match[1]));
  if (claimedCounts.some((count) => count > glossaryCount)) {
    errors.push(label + ' claims more glossary terms than the unique catalogue contains (' + glossaryCount + ').');
  }
}
if (/Every term from ICT['’]s YouTube channel|The complete reference — no fluff/i.test(glossary)) {
  errors.push('The glossary must not claim exhaustive coverage of an external channel or mentorship series.');
}
if (/true weekly delivery direction|without meaningful retracement/i.test(glossary)) {
  errors.push('The glossary must avoid deterministic weekly-profile and liquidity-void outcome claims.');
}

if (errors.length) {
  for (const error of errors) console.error(`SEO guide quality guard failed: ${error}`);
  process.exit(1);
}

console.log(`SEO guide quality guard passed for ${slugs.length} guides: metadata fields, worked examples, FAQs, and related-guide targets are present.`);

