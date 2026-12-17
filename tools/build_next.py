"""Rebuild P96–119 from the static shell and section templates."""
from pathlib import Path
from html import escape
import re
from guide_pages import PAGES as guide
from report_pages import PAGES as report
from journey_pages import PAGES as journey

ROOT = Path(__file__).resolve().parents[1]
shell = (ROOT/'pages/404.html').read_text('utf8')
manifest = (ROOT/'js/manifest.js').read_text('utf8')
titles = {slug: title for title, slug in re.findall(r"title: '([^']+)', route: 'pages/([^']+).html'", manifest)}


def build(pages, module):
    for slug, content in pages.items():
        prefix = shell.split('<main ')[0]
        prefix = re.sub('<title>.+?</title>', f'<title>{escape(titles[slug])} · Biosphere Wiki ĐBSCL</title>', prefix)
        prefix = prefix.replace('<body ', f'<body data-page="{slug}" ')
        prefix = prefix.replace('</head>', f'  <link rel="stylesheet" href="../css/{module}.css">\n</head>')
        suffix = shell[shell.index('</main>'):]
        suffix = suffix.replace('  <script src="../js/admin-interactive.js"></script>', f'  <script src="../js/illustrations.js"></script>\n  <script src="../js/{module}.js"></script>')
        main = '<main id="main-content" class="flex-1 wiki-next" tabindex="-1">\n'
        (ROOT/f'pages/{slug}.html').write_text(prefix + main + content.strip() + '\n  ' + suffix, 'utf8')


if __name__ == '__main__':
    build(guide, 'field-guide')
    build(journey, 'journeys')
    build(report, 'reports')
    from discovery_pages import PAGES as discovery
    build(discovery, 'discovery')
