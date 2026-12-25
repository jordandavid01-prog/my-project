# The David Family Tree

An interactive family history: fan chart, people, photographs and documents, timeline, map and open research questions.

It is a plain website with no build step. Serve the folder and open it:

    python3 -m http.server

- `people.js`: everyone in the tree, with stories, events and sources
- `archive.js`: documents, places, open questions and records to search
- `evidence.js`: how sure each link is, proofs, leads and what has been searched
- `app.js`, `style.css`, `index.html`: the site itself
- `img/`, `th/`, `face/`: pictures, thumbnails and portraits
- `CLAUDE.md`: guide for anyone working on this with Claude
- `check.js`: run `node check.js` to test the family links
- `map.json`: map outlines from Natural Earth (public domain)
