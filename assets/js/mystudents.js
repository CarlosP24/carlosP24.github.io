function htmlFix(html) {
    return (html || '').replace(/&apos;/g, '&#39;');
}

function studentsFeed(feed) {
    makeStudents(feed);
}

// Dynamically load js/students.js as a script
(function() {
    var s = document.createElement('script');
    s.type = 'text/javascript';
    s.src = '/js/students.js';
    document.head.appendChild(s);
})();

function makeStudents(feed) {
    var MONTHS = {
        jan:1, feb:2, mar:3, apr:4, may:5, jun:6,
        jul:7, aug:8, sep:9, oct:10, nov:11, dec:12
    };
    // "Sep 2024" / "September 2024" / "2024" -> 202409
    function parseDate(str) {
        if (!str) return 0;
        var parts = (str + '').trim().split(/\s+/);
        var m = MONTHS[(parts[0] || '').slice(0, 3).toLowerCase()] || 0;
        var y = parseInt(parts[parts.length - 1], 10) || 0;
        return y * 100 + m;
    }
    function year(str) {
        return Math.floor(parseDate(str) / 100) || '';
    }

    var KIND = {
        bachelor:     'BSc Thesis',
        master:       'MSc Thesis',
        phd:          'PhD Thesis',
        'short-stay': 'Short-stay'
    };

    // Newest first
    var entries = feed.entries.slice().sort(function(a, b) {
        return parseDate(b.begin) - parseDate(a.begin);
    });

    function renderEntry(entry) {
        var kind = KIND[(entry.type || '').toLowerCase()] || entry.type;
        var isMain = (entry.role || '').toLowerCase() === 'supervisor';

        // Date badge: "2024–2025", "2027" (same year) or "2026–present"
        var y0 = year(entry.begin), y1 = entry.end ? year(entry.end) : 'present';
        var dates = y0 === y1 ? y0 : y0 + '–' + y1;
        var badgesTop = '<span class="paper-card__badge paper-card__badge--date">' + dates + '</span> '
            + '<span class="paper-card__badge paper-card__badge--cv-teach">'
            + htmlFix(kind) + (isMain ? ' Supervision' : ' Co-supervision') + '</span>';

        var nameInner = entry.url
            ? '<a href="' + entry.url + '" target="_blank">' + htmlFix(entry.name) + '</a>'
            : htmlFix(entry.name);

        // The other supervisors: main supervisor(s) if I co-supervise, co-supervisor(s) if I supervise
        var othersHtml = '';
        if (entry.other_supervisors) {
            var plural = / and |,/.test(entry.other_supervisors) ? 's' : '';
            othersHtml = '<p class="paper-card__meta">'
                + (isMain ? 'Co-supervisor' : 'Main supervisor') + plural + ': '
                + htmlFix(entry.other_supervisors) + '</p>';
        }

        return '<div class="paper-card paper-card--cv paper-card--cv-teach">'
            + badgesTop
            + '<p class="paper-card__title">' + nameInner + '</p>'
            + (entry.institution ? '<p class="paper-card__authors">' + htmlFix(entry.institution) + '</p>' : '')
            + othersHtml
            + (entry.title ? '<p class="paper-card__meta"><em>' + htmlFix(entry.title) + '</em></p>' : '')
            + '</div>';
    }

    document.getElementById('studentsfeed').innerHTML = entries.map(renderEntry).join('');
}
