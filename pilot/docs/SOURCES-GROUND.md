# Sources for roads, fields and the shore

What the ground of the village is made from, besides what is in [SOURCES.md](SOURCES.md).

## Drives and garden paths

- The drives and paths to the houses in the village (`"drive": true` in config/roads.json) were read off the aerial photo
  of 18 May 1964 (©norgeibilder.no), house by house. Among them is the gravel drive from Fogdeveien between BORRE-087 and
  BORRE-093 to BORRE-090. What they are made of cannot be seen in every case, and then gravel is assumed.
- The street south-west of the junction at the town hall is in the same photo, with houses that were being built.
- Hedges and fences have an opening where a drive goes through them. How wide it was is assumed.

## Surfaces

- How worn each piece of road is, with patches, cracks, holes, loose gravel and wheel tracks, is imagined. That the paths
  in the wood of Borreparken were trodden earth is assumed.

## Gardens and fields around Kirkebakken

- Hedges, fences, kitchen gardens, paths and yards are read off the photo of 18 May 1964 (`data/plots.json`). Striped or
  light, sharp-edged plots are taken to be dug ground, and thin, straight lines to be fences. Fences and hedges were moved
  up to 3 m where the roads of the model are wider than those in the photo, and have gaps at the drives.
- The hedges round the market garden and in front of BORRE-098 follow the same photo. Their heights are from the photos
  of 1960, which put them 2 to 6 m too far east.
- The white wall, the yellow fence and the blue fence in Anker Knutsens vei are in Widerøe 136524 of 14 July 1964. The
  same photo shows cows north of the railway, corn between Raveien and the lane in the east, and a field of rapeseed
  behind it, which is taken to be bare soil in May. The other kinds of fence, and what grew in the beds, are assumed.

## Fields between the church and Steinbrygga

- Which fields were bare, sown or green follows the photo of 18 May 1964. Light, even ground is taken to be newly worked
  soil, and dark, even ground to be grass. What grew there is not known, and the lines after the harrow are assumed. Older
  fields nearer the vicarage are from Widerøe 2608 of 19 July 1960.
- The road down to the beach follows the same photo: light wheel tracks with grass between them, dark, high grass and
  ditches beside them, a strip where the track to the south meets the road, a dug plot, and rough places with bushes
  (`pipeline/config/verges.json`, step `verges`). A colour photo by Widerøe of 20 July 1963 shows the gravel reddish and
  brown. The size and place of each bush follow its dark spot in the photo, and are not exact. Which plants grew there is
  assumed: grass, last year's straw, cow parsley and nettles, and lyme grass at the beach.
  So is the higher grass at the foot of the churchyard wall and the walls of the park.
- Laser heights show today's road where the model has it. The photo of 1964 is up to 5 m off beside the road there.

## The market garden (BORRE-059)

- The outlines are measured in the photo of 18 May 1964 (©norgeibilder.no). Heights, colours, the chimney and the boiler
  house are read off Widerøe 2594 and 2595 (19 July 1960), 136524 (14 July 1964), and 185173 and 185174 (14 July 1968).
- The photo of 19 July 1960 already shows three greenhouses and the boiler house. The first drawing had only two, 3–4 m too
  far to the east. It is kept in the file with `to: 1960`, as the owner asked, and what is shown now has `from: 1960`.
- The largest greenhouse was only a frame in May 1964, and had its glass in July 1968. The photo of 18 May 1964 is the
  first that shows it, so that is its `from`.
- White parts of the roofs are taken to be glass painted with chalk against the sun, and white strips in the south to be
  covered hotbeds. That the light stacks by the hedge are panes and the others are boxes, is assumed.
- No source shows the inside. The tables, seedlings, tomatoes, pots, pipes and tools are assumed, here and in the other
  greenhouses of the model. So are the open doors and vents.

## Spillemannshaugen (BORRE-024)

- Place, width and height are measured in Kartverket's laser heights. The mound stands alone in the fields.
- In the photo of 1964 the field reaches right up to the mound, which is dark with trees and long grass. The crowns lean
  out from the middle of the photo, so the trees are put on the mound itself. A photo in Borreminne 2002, p. 30, shows
  them there, with a birch at one end and long grass at the foot. Kinds, heights and the place of each tree are assumed.
- Kartverket writes Spillemannshaugen, and Øivind Beckmann (Borreminne 2002, pp. 30–31) Spellemannshaugen. He writes that
  the mound has been dug, and that nothing is said to have been found.

## The shore

- The laser does not see the bottom of the sea. That it falls slowly outside low shores, and steeply outside quays and
  piles of stone, is assumed (`pipeline/seabed.py`). So are the sand, the weed and the surf.
