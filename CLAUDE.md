# The David Family Tree: guide for Claude

An interactive family history shared by several relatives. Plain HTML, CSS and JavaScript, no build step.

## Working together
- Run `git pull` before starting. Several people work here.
- For anything beyond a small fix, work on a branch and open a pull request.
- Say in the commit message what changed and what the source was.
- The site is also hosted as a Claude artifact owned by one family member. Pushing here does not update it. Its owner has to ask their Claude to pull and update the artifact.

## This repository is public
- Living people: name and birth year only. No full birth dates, addresses, emails or phone numbers. Mel's great-grandchildren carry their father's last name (the family's choice, December 2026).
- Don't commit raw scans or letters that show living people's details.
- Credit the hired genealogist only as "the genealogist the family hired, January 2023".

## Files
- `people.js`: `PEOPLE`, keyed by id. `n` short name, `full`, `he` Hebrew name, `s` sex, `y` years shown, `b`/`d` birth and death year, `line` a David, b Sokal, c Wolf, d Keller, and on Renee's side e Cohen, f Bernstein, g Kaplan, h Mishelevich, `f`/`m` parents' ids, `sp` spouse ids (list both ways), `living:1`, `faceq` the document a portrait is cropped from when nobody has confirmed who it shows (the page then says "Believed to be"), `story`, `facts` as `[date, place, title, detail, documentId]`, `src` sources, `notes` for doubts, `arts` document ids.
- `archive.js`: `ART` documents, `PLACES`, `QUESTIONS` open conflicts, `RECORDS` what to look for next, `OLDPICS` and `OLDLINKS` old public pictures of each place (say “general view” unless a caption names our address, and check the picture is free to reuse), `REPORTS` background accounts from outside sources, in our own words with a link.
- `kin.js`: works out how any two people are related. It uses only the `s` recorded for a person, never a guess. "Who are you?" on the site stores the choice on that device only, and offers only people with `living:1`.
- `fresh()` at the end of `app.js`: when someone comes back to an open tab, it reloads the page once if the site has been published since. It needs no version numbers.
- `SHELVES`, at the end of `archive.js`, sorts documents by kind for the Artifacts page. Add a document to `SHELF_OF` when its kind would put it on the wrong shelf, for example a ship's list, whose kind is Record. `START` is the row of highlights.
- The chart menu (`chartMenu` in `app.js`) explains each family in the viewer's own terms once they have said who they are, and in plain words otherwise.
- A new document needs `img/<id>.jpg` and a thumbnail `th/<id>.jpg`. Portraits are in `face/`.

## Evidence rules
1. No fact without a source. Never invent a record, archive reference or citation. If nobody has seen it, it is not a fact in the tree.
2. Every link starts unproven. Grade each one Proven, Probable, Possible or Needs confirming, and say why. Take anything disproven off the site (the family’s choice, December 2026) and say so in the commit message. `MEANS` in `evidence.js` says what each means: keep to it. An index, its transcription and its image count as one source.
3. Read the original image wherever one exists, not only the index. Quote the key words and save a crop as `img/crop-<id>.jpg`.
4. Unproven candidates go in `LEADS`, with a claim, a caution and the record that would settle it.
5. When a line stalls, widen out: siblings, witnesses, neighbours, the next town, a wider date range. Add those relatives too.
6. Before saying "not found", record exactly what was searched in `CHECKED`: which register, which years, which spellings or pages.
7. Work back one generation at a time. After each round, list the open slots and the best next record for each.
8. When a link becomes Proven, add it to `PROOFS` and give the family a short proof brief.

Also: never merge two people because their names match, and never fill a gap with a guess. When sources disagree, keep both and use `QUESTIONS`. Write plainly, for relatives of all ages.

### Where it lives
- `evidence.js`: `GRADES` (each link to a parent), `PROOFS`, `LEADS`, `LETTER`, `CHECKED`.
- `conf` in `people.js` says what names a person, not whether the link is proven: `doc` a record or dated photograph, `idx` an index entry only, `rep` reported by the genealogist and not seen, `mem` family memory, `pub` a published account whose own sources we have not seen, `trad` the Yichus letter.
- `gradeOf` gives every link a grade. One that rests only on family notes, with no entry in `GRADES`, shows as Needs confirming. One that rests on a record must have an entry, and `check.js` insists on it.
- A name match, even with the same birthday, is not enough to tie a record to a person. It also needs a named relative or a known address. Otherwise it goes in `LEADS`.
- Names from the Yichus letter are shown on the tree with a star and a dashed border, meaning no record confirms them yet (`conf:'trad'`), and so is anyone whose link is graded Needs confirming. Keep that mark until a record confirms the link. `LETTER` lists everyone the letter names. "Hide unconfirmed" removes those whose weakest link is Needs confirming.

## Checking a change
- `node check.js` should print `lint []`, `grades []` and `kin []`.
- Run `python3 -m http.server`, open the site, and click through the people you changed.

## Research notes
- zeydele.com does not permit automated collection. Search it by hand.
- Start with `QUESTIONS` and `RECORDS` in `archive.js`: they hold the open leads.
