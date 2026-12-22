"""Run after npm run build. Optionally pass the Schema.org HTTPS JSON-LD vocabulary file."""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

root = Path('out')
home = 'https://splivia.xyz/'
urls = ElementTree.parse(root / 'sitemap.xml').findall('{*}url/{*}loc')
blog = home + 'blog/'
articles = {blog + path.stem + '/' for path in Path('content/blog').glob('*.md')}
assert articles and {url.text for url in urls} == {home, home + 'privacy/', home + 'terms/', blog, *articles}
rules = RobotFileParser()
rules.parse((root / 'robots.txt').read_text().splitlines())
assert rules.site_maps() == [home + 'sitemap.xml']
for agent in ['Googlebot', 'bingbot', 'OAI-SearchBot', 'PerplexityBot']:
    assert all(rules.can_fetch(agent, url.text) for url in urls)
assert not rules.can_fetch('GPTBot', home)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def values(self, tag, attr, **filters):
        return [a.get(attr) for t, a in self.tags if t == tag
                and all(a.get(k) == v for k, v in filters.items())]


index = Page(root / 'blog/index.html')
titles, descriptions = set(), set()
for url in [blog, *articles]:
    path = '/' + url.removeprefix(home)
    html = (root / path[1:] / 'index.html').read_text()
    post = Page(root / path[1:] / 'index.html')
    title, = post.values('meta', 'content', property='og:title')
    desc, = post.values('meta', 'content', name='description')
    assert title and desc and title not in titles and desc not in descriptions
    titles.add(title)
    descriptions.add(desc)
    assert post.values('meta', 'content', property='og:description') == [desc]
    assert post.values('meta', 'content', property='og:image') == [home + 'icon.png']
    assert post.values('link', 'href', rel='canonical') == [url]
    assert post.values('meta', 'content', property='og:url') == [url]
    assert len(post.values('h1', 'id')) == 1 and '<title>' in html
    assert all('noindex' not in value for value in post.values('meta', 'content', name='robots'))
    for href in post.values('a', 'href'):
        if href.startswith('/blog/'):
            assert home + href[1:] in articles | {blog}, href
    if url != blog:
        assert path in index.values('a', 'href')
        assert post.values('h2', 'id') and post.values('article', 'id')

for path in ['privacy', 'terms']:
    legal = Page(root / path / 'index.html')
    assert legal.values('link', 'href', rel='canonical') == [home + path + '/']
    assert 'we will notify registered users' in (root / path / 'index.html').read_text()
    assert len(legal.values('h1', 'id')) == 1
page = Page(root / 'index.html')
assert len(page.values('h1', 'id')) == 1
assert page.values('link', 'href', rel='canonical') == [home]
assert page.values('meta', 'content', property='og:url') == [home]
assert page.values('meta', 'content', name='robots') == ['index, follow']
for tag, attrs in page.tags:
    for attr in ['src', 'href']:
        value = attrs.get(attr, '')
        if value.startswith('#'):
            assert any(a.get('id') == value[1:] for _, a in page.tags), value
        if value.startswith('/') and value not in ('/', '/download'):
            assert (root / value[1:].split('?')[0]).exists(), value
for path in ['404.html', 'open/index.html']:
    assert all('noindex' in x for x in Page(root / path).values('meta', 'content', name='robots'))
image = home + 'share.png'
assert page.values('meta', 'content', property='og:image') == [image]
assert page.values('meta', 'content', name='twitter:image') == [image]
assert (root / 'share.png').stat().st_size > 0
html = (root / 'index.html').read_text()
graph = json.loads(html.split('<script type="application/ld+json">')[1].split('</script>')[0])['@graph']
site, app = graph
assert site['@type'] == 'WebSite' and site['about']['@id'] == app['@id']
assert app['@type'] == 'SoftwareApplication' and app['downloadUrl'] == home + 'download'
assert site['url'] == app['url'] == home and app['softwareVersion']
if len(sys.argv) > 1:
    terms = {node['@id'] for node in json.loads(Path(sys.argv[1]).read_text())['@graph']}
    for node in [site, app, app['author']]:
        for term in [node['@type'], *(k for k in node if not k.startswith('@'))]:
            assert 'schema:' + term in terms, term
print('Static SEO checks passed')
