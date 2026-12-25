# The David Family Tree: guide for Claude

An interactive family history shared by several relatives. Plain HTML, CSS and JavaScript, no build step.

## Working together
- Run `git pull` before starting. Several people work here.
- For anything beyond a small fix, work on a branch and open a pull request.
- Say in the commit message what changed and what the source was.
- The site is also hosted as a Claude artifact owned by one family member. Pushing here does not update it. Its owner has to ask their Claude to pull and update the artifact.

## This repository is public
- Living people: name only. No birth dates, addresses, emails or phone numbers.
- Don't commit raw scans or letters that show living people's details.
- Credit the hired genealogist only as "the genealogist the family hired, January 2023".

## Files
- `people.js`: `PEOPLE`, keyed by id. `n` short name, `full`, `he` Hebrew name, `s` sex, `y` years shown, `b`/`d` birth and death year, `line` a David, b Sokal, c Wolf, d Keller, `f`/`m` parents' ids, `sp` spouse ids (list both ways), `living:1`, `story`, `facts` as `[date, place, title, detail, documentId]`, `src` sources, `notes` for doubts, `arts` document ids.
- `archive.js`: `ART` documents, `PLACES`, `QUESTIONS` open conflicts, `RECORDS` what to look for next.
- A new document needs `img/<id>.jpg` and a thumbnail `th/<id>.jpg`. Portraits are in `face/`.

## Evidence rules
- `conf`: `doc` = a record from the time, `mem` = family memory, `trad` = the handed-down lineage letter.
- Every new fact needs a source in `src`. An index entry is not the original record, so say which one was seen.
- Label guesses as guesses. When sources disagree, keep both and add or update an entry in `QUESTIONS`.
- Never invent a name or date to fill a gap. Don't merge two people because their names match.
- Write plainly, for relatives of all ages.

## Checking a change
- `node check.js` should print `lint []`.
- Run `python3 -m http.server`, open the site, and click through the people you changed.

## Research notes
- zeydele.com does not permit automated collection. Search it by hand.
- Start with `QUESTIONS` and `RECORDS` in `archive.js`: they hold the open leads.
