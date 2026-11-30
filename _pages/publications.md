---
layout: archive
title: "Publications"
description: "List of my publications"
excerpt: "List of my publications"
permalink: /publications/
author_profile: true
tags: [publications, research]
---
{% include base_path %}
<div class="pub-search-wrap">
  <input id="pub-search" type="search" placeholder="Search by title, author, keyword, year…" aria-label="Search publications" autocomplete="off" />
  <span id="pub-search-count"></span>
</div>
<div id="arxivfeed" data-featured-dois="{{ site.featured_dois | join: ',' }}" data-notable-dois="{{ site.notable_dois | join: ',' }}" data-editors-suggestion="{{ site.editors_suggestion | join: ',' }}"></div>
{% include other_works.html %}
<script type="text/javascript">
  var arxiv_authorid = "paya_c_1";
  var arxiv_format = "arxiv";
  var arxiv_includeComments = 0;
  var arxiv_includeSubjects = 0;
  var arxiv_max_entries = 0;
</script>
<script type='text/javascript' src='https://d1bxh8uas1mnw7.cloudfront.net/assets/embed.js'></script>
<script async src="https://badge.dimensions.ai/badge.js" charset="utf-8"></script>
<script type="text/javascript" src="{{ '/assets/js/myarticles.js' | relative_url }}"></script>