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

## Raveien and Borreveien had setts in 1964

The road from Kirkebakken to Horten is drawn with setts, which were laid around 1927.

- [Gjengangeren 17 December 1957](https://www.nb.no/items/URN:NBN:no-nb_digavis_gjengangeren_null_null_19571217_107_291_1?page=1):
  the road office wants to put asphalt on top of the setts, later. The next day the setts are called thirty years old.
- [2 September 1958](https://www.nb.no/items/URN:NBN:no-nb_digavis_gjengangeren_null_null_19580902_108_201_1?page=2): nobody
  knows when the road from Tveiten to Borre will get its asphalt.
- [5 February 1962](https://www.nb.no/items/URN:NBN:no-nb_digavis_gjengangeren_null_null_19620205_112_30_1?page=2): ice on
  the setts in Borreveien.
- [5 November 1964](https://www.nb.no/items/URN:NBN:no-nb_digavis_gjengangeren_null_null_19641105_114_258_1?page=0): a large
  part of the main road between Borre and Horten has setts. That is half a year after the day of the model.
- [13 March 1975](https://www.nb.no/items/URN:NBN:no-nb_digavis_gjengangeren_null_null_19750313_125_61_1?page=0): the road
  office put asphalt on them «some years ago». The exact year is not found.
- Borreminne 1995 and 1997: in the war only this road had setts, and a pupil at Granly from 1965 to 1972 walked on setts
  from Kirkebakken.
- A photo in colour of a parade on 17 May in the 1960s (Kaj Emil or Svend Aage Madsen, in the Facebook group Horten før og
  nå, rights not cleared, so it is not in the project) shows setts across the whole crossroads by the church.
- Widerøe 002594 (1960) and 141623 (27 August 1963) show the seam towards the asphalt from the south, opposite the
  steps to the park. It is measured in the first one. The seam in Sandeveien is in the same photo. In the second one the
  white dashes are on the setts at the crossroads, and by Vold there are none.
- **The bend by the vicarage had asphalt on top of the setts.** [Widerøe 128831](https://www.nb.no/items/d78315f672c3627ea7eae5ce7ba36cc7) of 24 June 1959 and
  [002608](https://www.nb.no/items/31861682fc0adbe3f7a2638eaddc0e79) of 1960, in colour (NB, public domain), show black asphalt with a sharp edge by the drive of
  the vicarage. It ends a little before the level crossing, in the north lane some 20 metres before the south one. On
  both sides of it the road is as pale and brown as the setts. The ends are measured in the second one, within a few
  metres, and are in `asphaltOnSetts` in `pipeline/config/roads.json`.
- The level crossing got asphalt by the rails in August 1959. A photo with the barriers of 1960 (from a newspaper, rights
  not cleared) shows how far it went: about a metre outside the rails, with setts on both sides.

## The level crossing on Raveien

- **The photo «Bommer og tog og brostein på Borre»** (printed, photographer unknown, rights not cleared, so it is not in
  the project) is taken from the side towards Horten, with the barriers down and a train on the road. The barriers,
  signals, fences and the thick pole are measured in it: the machines stand about 7.6 m apart, and a field is 0.46 m.
- **The colours are read from shades of grey.** The dark fields of the arms are as dark as the shields (51–58 of 255). The
  arms of the crosses are as light as the red barn and the train (68–103). So the fields are black and the crosses red.
- **Raveien crosses the track at 28 degrees**, and the barriers stand straight across the road, not along the track. The
  road to the park came out between them, so its mouth is moved there.
- **Assumed:** the side towards Borre behind the train, how far the fences went, the top of the pole, and which signal
  was for the road to the park.

## The main road through Åsgårdstrand had setts in 1964

Knut Nergaard tells it in «Da vi fikk brostein» (Broen, Aasgaardstrandiana 2006, pp. 35–37):

- The town council voted for setts on 18 April 1934. The work began at the southern border, by Johan Wesmanns vei, in
  May, and ended at Bedehuset in June. Until then every street in the town was gravel.
- The road from Kjær to the town got setts in the autumn of 1939.
- Strandveien got asphalt on top of the setts after 1975, and the rest was taken up in 1986.

So the whole road from Raveien at Kjær to Johan Wesmanns vei is drawn with setts (`setts` in
`pipeline/config/aasgaardstrand.json`). The other streets still had gravel or asphalt, as the photos of 1960 show. The
pattern of the stones is taken from Horten.
