# Sources for Keisemark, Braarudåsen, Holtandalen and Apenes

The part of Horten between the centre, the hospital, Borrevannet and Apenes: where it is from, and what is assumed. The
houses with a card have files in `pilot/data/keisemark`. All the others are `simpleHouses` in
`pipeline/config/keisemark.json`, and the ground comes from the step `nykirke`.

GJ is Gjengangeren, read at the National Library of Norway. Newspaper text was read by a machine.

## The simple houses

- **Where they stand, how large they are and which way they turn**: the aerial photo of 18 May 1964 (©norgeibilder.no).
  About 6350 footprints of today (OpenStreetMap contributors, ODbL) were laid over the photo, and a classifier told
  which of them had a roof there in 1964. It was trained on houses marked by eye, and the result was then looked over
  by eye, sheet by sheet. Houses that are gone today were drawn by hand in the photo.
- **Heights** are from today's laser (Kartverket, CC BY 4.0) where the house still stands. Elsewhere they are assumed.
- **Roof and wall colours** are assumed. The photo is black and white.
- A few garages and sheds may be missing, and a house rebuilt after 1964 may have the plan of today.

## The colour photos of 1960

The National Library has about 150 oblique photos in colour that Widerøe took over this part of Horten (numbers 002392 to
002600, public domain). The catalogue says 19 July 1960. But fruit trees are in bloom, and Lillås school stands in its
scaffolding, so they are from the end of May or June 1960.

Their cameras were found by matching the photos with each other (structure from motion), and then with the ground and the
outlines of the houses. Points seen from two sides come within half a metre to a metre, and a little more on the hill by
the school. A tall house leans outwards in the aerial photo of 1964, so the blocks were placed after the laser instead.

- Colours, storeys, balconies and doors of 001 to 009, 024, 042, 998 and 999 are from these photos. A house may have been
  painted again before 1964.
- A building that is missing in them, but is there on 18 May 1964, was built in between, as the hall in Grønligata (022).

## The ground

- **Roads and paths** are the lines of OpenStreetMap that the photo shows, moved where the photo shows another line, and
  lanes that are gone were traced in the photo: the old end of Kongeveien, Dammyrveien, the road through Knutsrød, and
  the path along the shore. Which streets had asphalt is assumed.
- **Roads, car parks and fills from after 1964** are evened out. The shore is that of the photo.
- **The ponds on Braarudåsen** have the height of the ground there today. Their use is not known: perhaps basins for
  the waterworks.

## The houses with a card (KEISEMARK-001 to 057, 998 and 999)

- **Lillås school** (001): GJ 16 January, 19 August (size and rooms), 6, 7 and 23 September 1960. Flat roofs, wings, covered way and yard
  are from the photo of 1964. The window bands and the brown fields of the long wing are from 1960. Which wing was used
  for what is assumed.
- **Åsen terrasse** (002 to 009): GJ 7 May 1958 about the gables. The first society had flats from March 1948. Which
  blocks belonged to the first is not known. The number of storeys is from the laser.
- **Wistings vei** (010 to 019): GJ 8 and 15 March 1952 and 17 January 1953 about the building societies.
- **The grocer in Olavs gate** (020): opened on 10 February 1958 (Horten leksikon), and in a list of 7 March 1963 in GJ.
- **The co-operative shop** (021): GJ 4 November 1960 and 13 February 1962.
- **Gartnerhallen** (998): GJ 24 December 1963 about the bus stop in Grønligaten. Widerøe's photo 002559 has the name of
  the hall as its title. The model first had it in the long hall further west (022), where there was only grass in 1960.
- **The tower house** (024), **the transformer station** (042) and **the transformer tower** (999) are drawn after the
  photos of 1960. What they were called and who owned them is not known. Masts of steel stood south of the tower in 1960. They are not certain in the photo of 1964, and are left out.
- **998 and 999** were taken from the end of the row, because another agent was giving out the numbers from 058.
- **The basin of the navy yard** (036): GJ 21 April 1964, and Horten leksikon, «Bassengbakken». It was filled in later,
  so its depth is not known.
- **Røreåsen** (037): [Lokalhistoriewiki](https://lokalhistoriewiki.no/wiki/Horten_kommunes_historiske_turstier) and
  Horten leksikon about the battery planned in 1903. The pits are measured in the photo; the height of the banks is
  assumed.
- **Two barracks at Sølvkronen** were to be torn down in 1958 (GJ 13 September 1958). They are not in the photo of 1964.
- **Street names**: Tomtegata and Seljestien got theirs in May 1959 (GJ 22 May 1959). Cards use the address of today.

## The houses after the colour photos (KEISEMARK-058 to 954)

- **Walls, roofs, windows, dormers, porches and balconies** are read house by house from Widerøe's oblique colour photos
  of 1960, nos. 002392 to 002619 (National Library of Norway, public domain). The card names the photo.
- **The date of the photos.** The catalogue says 19 July 1960, but the fruit trees are in bloom, so they are more likely
  from the end of May or from June.
- **Which house is which**: the place and the direction of the camera were worked out from houses known in the photo,
  and the houses of the map were drawn on top of it. Every house was then looked at by eye.
- **Place and size** are from the footprints of today (OpenStreetMap contributors, ODbL) where the aerial photo of
  18 May 1964 shows the same house, and from that photo alone where the house is gone. Heights are from today's laser.
- **Houses that came between the two photos** have `from` 1964-05-18, the first day that is known to show them. Their
  walls are assumed.
- **Walls that no photo shows** are assumed after the walls that are seen. The card says which ones.
- **Fences and hedges by the street** are assumed: the photos show that nearly every garden had one, but the kind and
  the exact line were not read.
- **Trees and bushes in the gardens** stand where the aerial photo is dark. The kinds are assumed.
- **Sheds** seen only from above have assumed walls and doors.
- **Addresses** are those of today (Kartverket). Who lived in the houses was not looked into, and is not told.

## The shore

- **The piers and the boats** are measured in the photo, in `src/falkensten/apenes-bay-places.js`. Thin lines beside the
  boats are taken to be masts. The kinds and colours of the boats are assumed.
- **The bathing pier** ends in a platform. It is probably that of Keisemarkens badehus from 1853 (GJ 18 June 1953).

## Not read

Borreminne 1992, 1995, 2004 and 2005 have articles about the waterworks, the building societies and the battery. Their
full texts could not be read on the net.
