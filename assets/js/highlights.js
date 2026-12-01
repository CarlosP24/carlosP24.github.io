/* Build the landing-page Highlights from the arXiv publications feed
   (/js/publications.js) and the labels in _data/paper_labels.yml.

   Card order:
     1. Curated papers: the latest `highlights.curated` papers carrying a
        label with `highlight: true` (e.g. Featured)
     2. Latest preprint      (dropped if already shown as a curated paper)
     3. Latest publication   (dropped if already shown as a curated paper)

   At most `highlights.max_papers` cards. The latest preprint and publication
   always show; curated papers fill the remaining slots, newest first.
   "Latest" follows the order of the arXiv feed.

   Abstracts are revealed on hover via CSS (.paper-card__abstract-hover).
   Badge colour encodes journal impact factor:
     orange  – preprint
     green   – published journal with IF > 5
     blue    – published journal with IF ≤ 5
*/

(function () {
  'use strict';

  /* ── Journal lookup table ─────────────────────────────────────────────── */
  var JOURNALS = [
    { match: 'Phys. Rev. Lett.',        label: 'Phys. Rev. Lett.',   highIF: true  },
    { match: 'Physical Review Letters', label: 'Phys. Rev. Lett.',   highIF: true  },
    { match: 'Phys. Rev. B',            label: 'Phys. Rev. B',       highIF: false },
    { match: 'Physical Review B',       label: 'Phys. Rev. B',       highIF: false },
    { match: 'Phys. Rev. X',            label: 'Phys. Rev. X',       highIF: true  },
    { match: 'PRX Quantum',             label: 'PRX Quantum',        highIF: true  },
    { match: 'SciPost Phys.',           label: 'SciPost Phys.',      highIF: true  },
    { match: 'SciPost Physics',         label: 'SciPost Phys.',      highIF: true  },
    { match: 'npj Quantum Mat',         label: 'npj Quantum Mat.',   highIF: true  },
    { match: 'Nature Physics',          label: 'Nature Phys.',       highIF: true  },
    { match: 'Nature',                  label: 'Nature',             highIF: true  },
    { match: 'Science',                 label: 'Science',            highIF: true  },
  ];

  function getJournalInfo(ref) {
    if (!ref || ref.length <= 1) return null;
    for (var i = 0; i < JOURNALS.length; i++) {
      if (ref.indexOf(JOURNALS[i].match) !== -1) {
        return { label: JOURNALS[i].label, highIF: JOURNALS[i].highIF };
      }
    }
    // Fallback: extract text before the first digit (volume number)
    var m = ref.match(/^([A-Za-z][A-Za-z.\s\-]+?)\s+\d/);
    return { label: m ? m[1].trim() : 'Journal', highIF: false };
  }

  var getArxivId = PaperLabels.arxivId;

  function boldMyName(authors) {
    return (authors || '').replace(/Carlos Payá/g, '<strong>Carlos Payá</strong>');
  }

  /* Light LaTeX cleanup for plain-text display */
  function cleanLatex(text) {
    return (text || '')
      .replace(/\$([^$]*)\$/g, '$1')                     // inline math: keep content
      .replace(/\\textit\{([^}]+)\}/g, '$1')             // \textit{x} → x
      .replace(/\\textbf\{([^}]+)\}/g, '$1')             // \textbf{x} → x
      .replace(/\\text\{([^}]+)\}/g, '$1')               // \text{x}   → x
      .replace(/\\[a-zA-Z]+\{([^}]+)\}/g, '$1')         // \cmd{x}    → x
      .replace(/\\[a-zA-Z]+/g, '')                       // lone \cmd  → ''
      .replace(/\\\\/g, '');                             // \\ → ''
  }

  function buildCard(entry) {
    var isPreprint = !entry.journal_ref || entry.journal_ref.length <= 1;
    var arxivId    = getArxivId(entry);
    var jInfo      = isPreprint ? null : getJournalInfo(entry.journal_ref);

    /* Badge */
    var badgeClass, badgeLabel;
    if (isPreprint) {
      badgeClass = 'paper-card__badge--preprint';
      badgeLabel = 'Preprint';
    } else if (jInfo && jInfo.highIF) {
      badgeClass = 'paper-card__badge--highif';
      badgeLabel = jInfo.label;
    } else {
      badgeClass = 'paper-card__badge--lowif';
      badgeLabel = jInfo ? jInfo.label : 'Journal';
    }

    /* Title link: DOI preferred, fall back to arXiv abstract page */
    var titleLink = entry.doi
      ? 'https://dx.doi.org/' + entry.doi
      : (entry.formats && entry.formats.html ? entry.formats.html : '#');

    /* Meta line */
    var metaParts = [];
    if (!isPreprint && entry.journal_ref) {
      metaParts.push('<a href="' + titleLink + '" class="paper-card__journal-ref">' + entry.journal_ref + '</a>');
    }
    if (arxivId) {
      var year = entry.published ? entry.published.substring(0, 4) : '';
      var yearLabel = year ? ' (' + year + ')' : '';
      metaParts.push(
        '<a href="https://arxiv.org/abs/' + arxivId + '" class="paper-card__arxiv-ref">'
        + 'arXiv:' + arxivId + yearLabel + '</a>'
      );
    }

    var card = PaperLabels.cardAttrs(entry);
    var tags = PaperLabels.tagsHtml(entry);

    return '<div class="paper-card' + card.cls + '"' + card.style + '>'
      + (tags ? '<span class="paper-card__tags">' + tags + '</span>' : '')
      + '<span class="paper-card__badge ' + badgeClass + '">' + badgeLabel + '</span>'
      + '<p class="paper-card__title"><a href="' + titleLink + '">' + entry.title + '</a></p>'
      + '<p class="paper-card__authors">' + boldMyName(entry.authors) + '</p>'
      + '<p class="paper-card__meta">' + metaParts.join(' &middot; ') + '</p>'
      + '<div class="paper-card__abstract-hover">'
      +   '<p class="paper-card__summary">' + cleanLatex(entry.summary) + '</p>'
      + '</div>'
      + '</div>';
  }

  /* ── arXiv feed callback ──────────────────────────────────────────────── */
  window.jsonarXivFeed = function (feed) {
    var entries  = feed.entries || [];
    var settings = PaperLabels.config.highlights || {};
    var nCurated = settings.curated    != null ? settings.curated    : 2;
    var maxCards = settings.max_papers != null ? settings.max_papers : 3;

    function isPublished(e) { return !!(e.journal_ref && e.journal_ref.length > 1); }

    var curated = entries.filter(PaperLabels.isHighlight).slice(0, nCurated);
    var latestPreprint = entries.filter(function (e) { return !isPublished(e); })[0] || null;
    var latestPub      = entries.filter(isPublished)[0] || null;
    var latest = [latestPreprint, latestPub].filter(Boolean);

    /* Latest preprint/publication always show (as curated cards if they are
       curated); the other curated papers fill the remaining slots. */
    var slots = maxCards - latest.length;
    curated = curated.filter(function (e) {
      if (latest.indexOf(e) !== -1) return true;
      return slots-- > 0;
    });

    /* A "Latest …" paper that is also curated is shown once, as curated */
    if (curated.indexOf(latestPreprint) !== -1) latestPreprint = null;
    if (curated.indexOf(latestPub)      !== -1) latestPub      = null;

    var html = curated.map(buildCard).join('');
    if (latestPreprint) html += '<p class="paper-card__section-label">Latest preprint</p>' + buildCard(latestPreprint);
    if (latestPub)      html += '<p class="paper-card__section-label">Latest publication</p>' + buildCard(latestPub);

    var el = document.getElementById('paper-highlights');
    if (el) el.innerHTML = html;
  };

  /* Dynamically load the publications feed */
  var s = document.createElement('script');
  s.type = 'text/javascript';
  s.src  = '/js/publications.js';
  document.head.appendChild(s);
}());
