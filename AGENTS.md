# Rules for agents

For everyone who changes this project with an AI agent. How to build and test is in
[DEVELOPMENT.md](pilot/docs/DEVELOPMENT.md), and so are the code rules that `npm test` checks.

## Time: what the model shows, and what it remembers

The model is called «Borre på 60-tallet». It covers 1954 to 1964 and shows **one day: 18 May 1964**, the day of the aerial
photo. The day is in `pilot/data/period.json`. Do not change it, and do not write the date into the code.
The whole rule, with examples, is in [PERIOD.md](pilot/docs/PERIOD.md).

1. **Show the newest state that the sources tell of, up to that day.** What came later is left out.
2. **Never delete a building that has been torn down, burnt or replaced.** Give it `to` in its file in `pilot/data`, and it
   is no longer shown. The model is going to get a switch between decades, and then it is needed again.
3. **Give a building `from` when a source tells when it came.** Use `YYYY`, `YYYY-MM` or `YYYY-MM-DD`, and name the source.
   Without dates, a building is taken to have stood all the time. Do not guess a date: leave it out, and say so in
   `missing`.
4. **Tell on the card what stood there before**, when something newer took its place.
5. **There is no switch yet.** Do not build one, and do not add things from other decades, unless the owner asks for it.

## Houses

- A number (`BORRE-001`, `HORTEN-001`, `MOSS-001`, `SKOPPUM-001` …) never changes, and is never given to another house.
- Everything needs a source. What is assumed is called assumed, on the card and in the panel «Hva er ekte?».
- Private pictures and names of people who may be living are never put in the project. It is public.

## Working together

- Several agents work on `main`. Fetch and merge before you push, and run `npm test` after a merge.
- Make a release only when the owner asks for one.
