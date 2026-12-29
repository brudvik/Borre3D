# The period: 1954 to 1964

The model shows Borre in the years from 1954 to 1964. Its title is «Borre på 60-tallet».

**The rule: where something changed in these years, the model shows the newest state that the sources tell of.** The
last source is the aerial photo of 18 May 1964 (©norgeibilder.no), which most of the ground is drawn from.

- What was built, rebuilt or put up by then is in the model, even when it is not in the photos from 1959 and 1960.
- What was gone by then is not shown, but it is kept, with the date. It also keeps its number.
- When a newer building took the place of an older one, the text on its card says what stood there before.
- What came after May 1964 is left out. Later pictures may still tell what an older house looked
  like, when the text says so.
- Timetables, telephone numbers and names of people are from the source that is named, most often from 1960.

## How the time of a building is written

The day the model shows is in `pilot/data/period.json`. The files of the houses, in `pilot/data/borre` and the folders
beside it, may have two dates, on the house or on one of its `buildings`:

- `from`: when it was built. If that is not known, the day of the first source that shows it.
- `to`: when it was torn down or burnt. If that is not known, the day of the first source where it is gone.

A date is `YYYY`, `YYYY-MM` or `YYYY-MM-DD`, and a short one counts as its first day. A building is shown from the day in
`from`, and until the day before `to`. Without dates it is taken to have stood all the time. The uncertainty is told in
`facts` or `missing`, and the source is named in `sources`.

- **A house is gone:** keep its file, and add `to`. A house that only the pipeline knows (`register-ids.json`) gets a file
  first, with its measures from `buildings.json`. BORRE-053 is an example.
- **A new house on an empty plot:** a file with `from`. The card of the plot is used for days before that.
- **A new building took the place of an old one with the same use:** both are in `buildings` of the same house, with `to`
  on the old one and `from` on the new one. BORRE-056 is an example.
- **Drawn by hand:** the function that builds it asks `isStanding` in `src/core/period.js` first. BORRE-288 is an example.

`npm test` checks the dates, and that no two houses stand in the same place at the same time.

The dates are there because the model may get a switch between decades. What such a switch also needs is not made:
the ground, the roads, the gardens and the trees have no dates, and the old shop of Amundsen is only drawn as it was after 1961.

Until December 2026 the model showed 1960, so some file names and links still have that year in them.

## Not yet brought up to 1964

These places still show an earlier state:

- Twenty plots at Kirkebakken where houses came between June 1959 and May 1964: BORRE-088, 094, 103, 105, 112, 117, 118,
  122, 127, 131, 133, 138 and 173 to 180. The foundation at BORRE-100 had a finished house on it in 1964.
- Gannestad (BORRE-134, 144 and 146): the old houses. The new nursing home opened in May 1964, and the old
  wing was gone.
- The town hall: the lawns and the path of flagstones by the road (Gjengangeren, 4 March 1961, p. 3).
- The churchyard: the wall of stone from Ramsli (Gjengangeren, 21 April 1961, p. 1) has not been compared with ours.
- Glenne: the school that was being built in 1964.
- Åsgårdstrand follows Widerøe's photos of 20 July 1963, the newest there are, where they show a house or a
  boat. Some houses are only in photos of 1960. The aerial photo of 18 May 1964 does not reach the town.
