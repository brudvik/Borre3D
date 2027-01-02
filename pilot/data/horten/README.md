# Houses of Horten with files of their own

One file for each house: `003.json` is `HORTEN-003`. The files work like those described in `../borre/README.md`. A new
house gets the next free number, and a number is never used again for another house. After `999.json` come `1000.json` and
so on, with four digits.

Horten station (`HORTEN-001`) and Lindenbrua (`HORTEN-002`) are in `register.json`. They were `BORRE-189` and
`BORRE-190` before the town got its own numbers. Those numbers are kept as `formerId`, still lead to them, and are never
used again.

Simple houses from the map, which nobody has studied yet, have no number.
