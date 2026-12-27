# Sources and decisions

What is measured, what is assumed, and all sources are listed for visitors in the panel "Hva er ekte?"
(`pilot/src/page/about.html`). This page holds the notes a developer needs.

## Rights

Credits: Widerøe / National Library of Norway (public domain), ©norgeibilder.no, ©Kartverket (CC BY 4.0),
©OpenStreetMap contributors (ODbL), and A.B. Wilse / Norsk Folkemuseum (model for the church).

**Pictures used by permission** (told by the project owner, 27 December 2026):

- `church-glass.jpg` is made from pictures in a paper by Kristine Aas Frøysa, who has given permission with credit.
- The stained glass is by Sverre Pettersen (1884–1959), and is normally protected to the end of 2029. His heirs gave
  Frøysa permission, with credit to him, and with the right to pass it on for use in local history. Ask again before
  any other use, such as a commercial one.
- Pictures from the Facebook group "Du vet du kommer fra Borre" may be used, by agreement with the group.

The credits are in the panel "Hva er ekte?" and must stay there.

## Surfaces

The wood, roof tiles, brick, stone, plaster, asphalt, gravel and bark are photographs from [Poly Haven](https://polyhaven.com)
under CC0, which asks for no credit: fine_grained_wood, wood_peeling_paint_weathered, ceramic_roof_01, red_brick_03,
granular_concrete, white_plaster_rough_01, worn_asphalt, gravel_floor_02, bark_brown_02 and pine_bark. They are not from
Borre. Only the structure is used; the colours are those of the houses. The originals (1K, `diff` and `nor_gl`) are in
`research/01_fritt_public-domain/polyhaven_cc0`, which is not in git.

## Church

- Roof heights are from the surface model of Kartverket. Windows, doors, the turret and the bricked-up door follow
  photos from 1950 and 1952.
- The stained glass from west to east: the history of Israel, the life of Jesus, and Joseph, Samuel, Moses and Isaiah.
- The bell in the turret is by Olsen Nauen (1846, 100 kg). Its size and suspension are estimated. The open shutters are
  a choice. The bell from 1807 (Borger Riise) is not drawn, because nobody knows where it hung.

## Village

- The town hall follows the working drawings of 31 March 1958. The station was yellow with white windows in 1960 and was
  painted later (local knowledge, and colour photos from 1967–1977).
- The Start memorial has been moved since. Its place in 1960 is read from the aerial photo of 1964.
- The houses in the south follow Widerøe 128834 (24 June 1959). `n_hall357` and `n_hall355` are not in that photo, and
  are marked as assumed. Whether BORRE-159 and BORRE-160 stood there in 1960 is an open question.
- The path behind the church follows the aerial photo of 18 May 1964. The door of the Eyde mausoleum faces north.
- There are no flagpoles at the church gate or the war memorial: photos from 1950 and 1959 show none.

## Landscape, park and railway

- About 400 farm houses stand on footprints from today's map, where the photo of 1964 shows a roof and a shadow.
- The breakwater follows the photo of 1964. That it was there in 1960 is local knowledge.
- The cutting of today's road at the level crossing has been filled in.
- The train follows an invented timetable, not a real one. `railway/moving-train.js` moves its boxes in the register.

## Assumed life and wear

Nothing here has a source: where cows and horses grazed, which chimneys smoke, where washing, bicycles, woodpiles,
mailboxes and milk cans stood, which cars drove by, and how worn each house was. The bell is a synthetic imitation, and
that it strikes the hours is assumed. The panel "Hva er ekte?" says so to the visitor.

## Time of day

The sun follows its path over Borre on 20 August, in Norwegian standard time. The full moon is imagined. The sky is also
used for reflections, stored as RGBE; without that, everything turns black at night.
