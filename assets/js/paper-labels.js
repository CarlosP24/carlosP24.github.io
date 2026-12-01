/* Paper labels (Featured, Notable, Editors' Suggestion, …), shared by the
   Publications page (myarticles.js) and the landing-page Highlights
   (highlights.js).

   Configuration lives in _data/paper_labels.yml and is injected by
   _includes/paper_labels.html as window.PAPER_LABEL_CONFIG. */

window.PaperLabels = (function () {
  'use strict';

  var config = window.PAPER_LABEL_CONFIG || {};
  var labels = config.labels || [];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function norm(key) { return String(key || '').trim().toLowerCase(); }

  /* label id → set of normalised DOIs / arXiv IDs */
  var keySets = {};
  labels.forEach(function (l) {
    var set = {};
    (l.papers || []).forEach(function (k) { if (norm(k)) set[norm(k)] = true; });
    keySets[l.id] = set;
  });

  /* arXiv ID without version, from the feed entry's abs URL */
  function arxivId(entry) {
    var m = (entry.id || '').match(/arxiv\.org\/abs\/([^\/\?#]+)/i);
    return m ? m[1].replace(/v\d+$/, '') : null;
  }

  /* Labels of a feed entry, in config order */
  function forEntry(entry) {
    var doi = norm(entry.doi), id = norm(arxivId(entry));
    return labels.filter(function (l) {
      var set = keySets[l.id];
      return (doi && set[doi]) || (id && set[id]);
    });
  }

  function isHighlight(entry) {
    return forEntry(entry).some(function (l) { return l.highlight; });
  }

  function tagHtml(l) {
    var mark = l.logo
      ? '<img src="' + esc(l.logo) + '" alt="" class="paper-label__logo">'
      : (l.icon ? '<span class="paper-label__icon">' + esc(l.icon) + '</span>' : '');
    return '<span class="paper-label paper-label--' + esc(l.id) + '" title="' + esc(l.name)
      + '" style="--label-color:' + esc(l.color || '#888') + '">'
      + mark + esc(l.name).replace(/ /g, '&nbsp;') + '</span>';
  }

  /* HTML for all tags of an entry ('' if none) */
  function tagsHtml(entry) {
    return forEntry(entry).map(tagHtml).join('');
  }

  /* Class + inline style for the card, from its first label */
  function cardAttrs(entry) {
    var l = forEntry(entry)[0];
    if (!l) return { cls: '', style: '' };
    return {
      cls: ' paper-card--labelled paper-card--' + esc(l.id),
      style: ' style="--label-color:' + esc(l.color || '#888')
        + ';--label-bg:' + esc(l.background || 'transparent') + '"'
    };
  }

  return {
    config: config,
    arxivId: arxivId,
    forEntry: forEntry,
    isHighlight: isHighlight,
    tagsHtml: tagsHtml,
    cardAttrs: cardAttrs
  };
}());
