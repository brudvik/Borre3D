# Sources and decisions

What is measured, what is assumed, and all sources are listed for visitors in the panel "Hva er ekte?"
(`pilot/src/page/about.html`). This page holds the notes a developer needs. Which year it shows: [PERIOD.md](PERIOD.md).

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
granular_concrete, white_plaster_rough_01, worn_asphalt, gravel_floor_02, bark_brown_02, pine_bark and
sparse_grass. They are not from
Borre. Only the structure is used; the colours are those of the houses. The originals (1K, `diff` and `nor_gl`) are in
`research/01_fritt_public-domain/polyhaven_cc0`, which is not in git.

## Sounds

The train is described under "Landscape, park and railway". The other recordings are from [Freesound](https://freesound.org)
under CC0, which asks for no credit, except the bus. None of them is from Borre. They were measured, not listened to.

| Sound                             | Recording                                                                                                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Church bell                       | 321628, extrafonia: a single bell in Pretoro, Italy. No recording of the bells in Borre was found                                                                                                                                     |
| Birds, wind                       | 687148, eternalframe: a forest at Dælivann near Oslo in early spring; 817192, craigsmith: strong wind through trees                                                                                                                   |
| Sea, gulls, ropes                 | waves 443018 (cribbler, Varberg in Sweden), at a quay 260263 (richardemoore, Oregon), gulls 538016 (Canardo55, the Netherlands) and 73497 (nigelcoop), ropes 439365 (Falcet, Montenegro) and 145721 (Rmutt, a ferry in San Francisco) |
| Bus: idling, starting and driving | **Copyright (c) Stoppested [https://www.youtube.com/watch?v=C4hBCoeT9f0]**, used by agreement, must be credited: a Volvo B615 from 1964, cut by the step `bus-sound`                                                                  |
| Door of the bus                   | 322145, YleArkisto, **CC BY 4.0, must be credited**: "Linja-auto, bussi, ajoa / Old bus, coach, Volvo B 22/5600" [https://freesound.org/s/322145/], cut and level-adjusted                                                            |
| Horn of the bus                   | 451697, kyles                                                                                                                                                                                                                         |
| Steps                             | asphalt 637556 (kyles), stone 784301 (SecureSubset), gravel 556002 (Nox_Sound), grass 764531 (ChloePieterse)                                                                                                                          |

The originals are the previews at Freesound, in `research/01_fritt_public-domain/freesound_cc0`, which is not in git.

## Houses

- Widerøe's colour photos of 1960 (002383 to 002699) have the date 19 July 1960 in the catalogue. But fruit trees are in bloom,
  the fields are newly sown and a school has its break, so they are from the end of May or June. We write «spring 1960», and on
  the cards «forsommeren 1960».
- Shapes, wings, dormers, chimneys and colours of the houses follow Widerøe's oblique photos in Nasjonalbiblioteket: 128831
  and 128832 (1959), 2607 and 2608 (July 1960, in colour), and 115412 to 115427 (July 1963).
- The vicarage with its barn and storehouse, Vadlatun with its porch, and the roof of the station follow 2608.
- The place of every building at the vicarage is measured in the aerial photo of 18 May 1964, which agrees with today's
  outlines on OpenStreetMap. The camera of 2608 was then found from the roofs, and the garden, the hedges, the lane, the yard
  and the fields were read off the photo (`pipeline/config/vicarage.json`). So was the white line round the front garden, with
  its opening and the path to the door. That it was a picket fence is local knowledge. The narrow part and the
  roof terrace at the north end follow 128831 and a photo from 2011 on Wikimedia Commons (Knut Riksen jr.), only looked at.
  A bank against the noise of the new main road was taken out of the laser heights.
- The barn of the vicarage is open. The way in, the ramp and the slope of the yard down to the doors are from 2608 and 128831.
  Everything inside is assumed, after how large barns were usually arranged.
- The houses at Hallingstad, Steinbrygga, Gannestad and up towards Glenne have a file each in `data/borre`, with the
  photos that were used. Besides those above they are Widerøe 7617 (1936), 22258, 22265 and 22277 (May 1950), 32471 to
  32479 (June 1951), 103125 and 103135 (3 September 1956), 128833 and 128834 (24 June 1959), and 115412 and 115413
  (20 July 1963, in colour).
- Houses that came between 24 June 1959 and 18 May 1964 are plots (`"shape": "plot"`) with a file in `data/borre`. Colours and
  windows follow Widerøe 136524 (14 July 1964) and 185173 (14 July 1968); in Fogdeveien from number 15 they are assumed.
- The woods and fields behind the town hall are from the aerial photo of 14 June 1954 and the photos of 1959
  (`woods1954` and `builtAfter1959` in `pipeline/config/landscape.json`).
- The colours of the grass, the soil and the roofs are matched to the colour photos 2594, 2595 and 2608.
- Google Street View was only used to see how houses that still stand look today. Nothing from it is stored in the model.
- The toilets in the park: a low wooden house stands at the edge of the wood in Widerøe 66106 and 103105 (March 1954),
  and in the same place in the aerial photo from 1964. That it was brown, with four rooms under one roof, and that
  the doors faced the vicarage, is local knowledge. The roof is assumed.
- The hut in the field (66106, 103105) and the tall shed by the sea (103105) are measured in the same photos. Their use is
  remembered with some doubt. The hut seems to be gone in the aerial photo from 1964, and no photo between shows either.
- The gate, the wall and the house in Borreparken follow Dagbladet's photos from the early 1960s (DigitaltMuseum
  011013622718, 011013622720, 011013622721 and 011013622723, CC BY-NC-ND) and photos on Wikimedia Commons from 1987 and 2021. They are only looked at, not used. The gate still stands, with the same boulders on its pillars as in the 1960s.
- The line of the wall and the place of the gate pillars are measured in Kartverket's laser heights (ground and surface).
  South of about y = -220 trees hide the wall, so the line there is less certain.
- The narrow opening beside the gate is in a photo from 2021. The ladder and the pole in one of Dagbladet's photos are
  left out, since a resident says that no ladder stood there.
- The rings on the gate are from 2021. That the sign has been there since the park opened, and that there were flagpoles
  by the gate and by the house, is local knowledge. Their places are measured in photos from the 2010s and 2021. The tall
  one is about 14.5 m. The height of the two by the gate is assumed. That the flags are up is a choice.
- The flags are 16 by 22 parts, and a third as long as their pole is high. The rule and a table are in "Garden: skikk og
  bruk, det norske flagg" (https://www.nrof.no/wp-content/uploads/2020/01/Garden-skikk-og-bruk-det-norske-flagg.pdf).
- The oaks by the house are in the aerial photo from 1954 and in photos from 1987 and later. The birch by the tall flagpole
  was small in 1954 and 1964.
- The sheep are in the photos of the house. How many there were, and that they went there in 1960, is assumed.

## Church

- Borre church, outside and inside: see [SOURCES-CHURCH.md](SOURCES-CHURCH.md).

## Village

- The town hall follows the working drawings of 31 March 1958. The station was yellow with white windows in 1960 and was
  painted later (local knowledge, and colour photos from 1967–1977).
- The Start memorial has been moved since. Its place in 1960 is read from the aerial photo of 1964.
- The houses in the south follow Widerøe 128834 (24 June 1959). `n_hall357` and `n_hall355` are not in that photo, and
  are marked as assumed. Whether BORRE-159 and BORRE-160 stood there in 1960 is an open question.
- The path behind the church follows the aerial photo of 18 May 1964.
- There are no flagpoles at the church gate or the war memorial: photos from 1950 and 1959 show none. When they came is
  not known. A flag at the church is first told of in Gjengangeren, 26 August 2000.

## Landscape, park and railway

- About 400 farm houses stand on footprints from today's map, where the photo of 1964 shows a roof and a shadow.
- The road from Fjugstad to Åsgårdstrand (`pipeline/aasgaardstrand.py`, config/aasgaardstrand.json): Raveien and
  Kjærveien were traced in the photo "Nøtterøy - Tjøme 1960" at norgeibilder.no (project 4439), taken as screenshots
  of the map view at 0.33 and 0.66 m per pixel. The road followed today's line within a few metres, with no
  roundabout. North of Fjugstad, Raveien is the one in config/south.json, which goes first. The streets of the town
  are those on OpenStreetMap that the photo shows; which ones was decided by looking. The main road from
  Kjær to Johan Wesmanns vei had setts, see SOURCES-GROUND.md. That Raveien and the coast road further south were
  asphalt and the rest gravel is assumed from Widerøe's colour photos of 1960 (002626, 002627).
- The houses towards Åsgårdstrand are today's footprints with a sharp edge along their outline in the photo of 1960,
  sharper than the same outline moved 3 m. Houses that are gone are missing, and some sheds in woods are wrongly kept.
- The houses of Åsgårdstrand (`data/aasgaardstrand`): every roof in the town was measured in "Nøtterøy - Tjøme 1960" at
  norgeibilder.no, and compared with Widerøe's oblique photos of 1960 and 1963 at Nasjonalbiblioteket (public domain).
  The camera of each oblique photo was found from known points, so that walls and windows could be placed and heights
  measured. Each file names its photos. Of 383 properties, 332 rest on oblique photos (`photo`). No oblique photo
  reaches the 48 with `map`, most of them north of y -2990 and along the coast road in the south, so only the roof is
  known. Walls that no photo shows, and what the outbuildings were used for, are assumed. Addresses and property numbers
  are today's, from Kartverket.
- Houses built between 1960 and 1963 are left out where the vertical photo shows an empty plot.
- Trees and bushes in the town are dark or rough spots in the same photo. Spruce or broadleaf follows from the shape of
  the crown and the shadow, and is often a guess. Only every other tree in the northern spruce wood is planted, to keep
  the model fast.
- The waterworks ponds, the football pitch with its clubhouse, and the petrol station and the kiosks on the quay are in
  the photos of 1960. Who ran the kiosks is not known.
- Drawings of the town hall in Åsgårdstrand, two private photos of Sandeveien from about 1990, and the photos in the
  decision of Riksantikvaren are only looked at. **They must not be published.** Google Street View was used to check
  which old houses still stand; nothing from it is stored.
- Piers and fill lower than 2.5 m today, where the photo of 1960 shows dark, even water, are sea.
- South of the wide terrain (y -2470), a 30 m grid from Kartverket's 10 m model goes on past Åsgårdstrand. In the
  wide terrain east of the farms and south of the photo of 1964, the woods and fields of the photo of 1960 replace
  the drawn ones.
- The breakwater follows the photo of 1964. That it was there in 1960 is local knowledge.
- Steinbrygga: both arms, the quay, the old pier south of them, the boats and the road along the shore are measured in
  the photo of 18 May 1964 at 0.17 m per pixel. Widerøe 32476 (20 June 1951) shows the southern arm with rowing boats,
  and the old pier as a row of stones. In 1964 the old pier has a smooth, light top, which is drawn as concrete.
- The houses at Steinbrygga (`data/borre`) are measured in the same photo. The dark house with the cross gable is also in
  Widerøe 32476. The market gardens of Per Jensen and Køltzow are described in Borreminne 2009, pp. 104–107. Which
  buildings were theirs follows from the drying house and the greenhouses, and from today's property numbers.
- The cutting of today's road at the level crossing has been filled in. Raveien runs there as in the aerial photo of 1964.
- The locomotive follows El 1 no. 2001 (Beagle84 2007, Wikimedia Commons, CC BY-SA 3.0). Inside the cab is assumed.
- The saloon of the coaches follows photos of wooden local coaches at DigitaltMuseum (Norsk Jernbanemuseum): litra Co4c
  in 1951 (JMF017308) and 1954 (JMF017303). Colours, hand brake, map, signs and which coaches ran here are assumed.
- The whistle and the rolling train are from "EL1 2001 Norsk MuseumsTog", filmed at Bryn and published in 2008.
  Copyright (c) NjkJarle [https://www.youtube.com/watch?v=DJonIXu1KD0]. Used by agreement with the owner, who must be
  credited. The whistle is heard after the train has passed, so that it belongs to the El 1 is likely, not certain.
- The whistle follows NSB's safety rules (Trykk 401, § 310, https://jernbane.net/norge/Trykk401/401_VI.html; edition
  unknown): one long blast before a crossing. That it sounds at every station, coming and leaving, is a choice.
- `railway/moving-train.js` moves the boxes of the train in the register.
- The train of the main line is described in [SOURCES-ADAL.md](SOURCES-ADAL.md).
- Ditches around the burial mounds: the shapes, with the banks of earth that lead across them, are in Kartverket's
  laser heights. Bjørn Myhre (Borreminne 1991, pp. 39 and 41) writes that about half of the earth in the mound he
  examined came from its ditch, and that water still stands in parts of the ditches in winter. The dark, damp ground in
  them is assumed from that, and from what a resident told us.

## The way to Skoppum and Horten

- Printed departures from Horten, trains and buses: Gjengangeren, 25 May 1960, p. 7
  (https://urn.nb.no/URN:NBN:no-nb_digavis_gjengangeren_null_null_19600525_110_120_1). The way back and the times on the
  way are estimated from the running time. In print and in the model, estimated times are in italics.
- Extra trains and buses run between the printed ones, so that a visitor never waits for hours. That is a choice.
- **For later: the timetable of 1964.** Gjengangeren, 2 May 1964, p. 7
  (https://urn.nb.no/URN:NBN:no-nb_digavis_gjengangeren_null_null_19640502_114_101_1) gives only five trains from Horten,
  on weekdays: 14.55, 16.00, 17.15, 18.40 and 20.00. All other departures, and all on Sundays and holidays, were NSB
  buses. The rule of the newest state asks for that table, but the owner chose on 1 January 2027 to keep the trains of
  1960 for now, so that there is more to see. To change it, change `railway/departures.js` and the bus, and the boards.
- Every road line was measured against the photo of 18 May 1964 (©norgeibilder.no) in December 2026. Streets that the
  photo does not show were taken out, and streets that it shows were put in. Roads that were new between 1960 and 1964
  cannot be told apart. Skoppum has [a page of its own](SOURCES-SKOPPUM.md).
- The square at the town hall was skewed in 1964 too: its northern edge does not stand square to the house. The way in
  was at the northern corner, and a gravel walk led from the road to the main steps. In 1964 the road to Borreparken left
  Raveien south of the level crossing and followed the track first; a farm road ran on beside the track. Oblique photos
  from 1951 (Widerøe 32476) show the row of trees, but hardly a road, so it may have been simpler in 1960.
- Tracks, roads and houses follow the photo of 18 May 1964 (©norgeibilder.no). Heights are Kartverket's (CC BY 4.0), and
  street lines are from OpenStreetMap (ODbL). Houses close to the bus road were moved up to four metres from it.
- The pond in the wood south of the underpass at Sandeveien is in the photo of 1964, with the same outline as on
  Kartverket's map today (CC BY 4.0). Its level is from the laser heights. The colour of the water is assumed.
- The grove north-east of the underpass, the row of trees along it and the wood to the south are in the same photo. The
  main road of today lies where the grove was. Which kinds of trees and bushes grew there, and each place, is assumed.
- Granly skole: two colour photos by Widerøe from 1960 (002589 and 002603, National Library) were fitted to the ground.
  The cameras are in `pipeline/inputs/camera-2589.npy` and `camera-2603.npy`. The school buildings, the shelter, the
  flagpole, the fences, the nursery and the colours of the houses near by were measured or read in them, and checked
  against BK 4026 from 1956 and photos from the road (the Facebook group «Du vet du kommer fra Borre»). Both photos show
  the flagpole without a flag. The history is from Borreminne 1997 pp. 89–104 and 2018 p. 220.
- The main road past the school follows the asphalt in photo 002589 down to y = 1575, and the photo of 1964 south of it.
- The west side of the school, what the low wing was used for, the classrooms and the wires between the poles are
  assumed. The subway, the playground and the sports ground came later, so `pipeline/config/granly.json` lists where the
  laser heights are replaced by an even slope.
- Fagerlund, Vestmannrød, Fjugstad and Adalstjernet: places and sizes, drives, gardens and woods were read in the aerial
  photo «Nøtterøy – Tjøme 1960» (norgeibilder.no), and are in `pipeline/config/south.json`. The photo was taken before the
  leaves came, so the open land was drawn by hand. Fagerlund follows Widerøe 22258, and Fjugstad 22250 and 22255, all from
  May 1950 (National Library). The main house at Fjugstad is about 8 m longer in 1960 than in 1950. It was rebuilt in 1956
  (Borreminne 2020, p. 49–52). Vestmannrød follows Borreminne 2016, p. 93–101, and a later colour photo printed there.
  Assumed: the red of Fagerlund, the ochre of the barn at Fjugstad, walls that no photo shows, what the small houses were
  used for, and that the house east of the road is Lille Vestmannrød. The ground below the university, its car parks and
  the roundabout is laid evenly between the edges.
- The peat shed at Adalstjernet is in the same photo. The narrow track and the trolleys are told about in Borreminne 2007,
  p. 76–78, and their place is assumed. The pond has the outline of OpenStreetMap, which fits the photo. Pines are drawn as
  small spruces.
- The ground at Tonsåsen: roads, gardens and fields are traced in the same photo of 1964. The path from Tonsåsen down to
  the avenue is assumed.
- The ground from Glenne to Gannestad (`pipeline/config/glenne.json`): roads, fields, ditches, woods and planted spruces
  are traced in the photo of 18 May 1964, at 0.17 m for each pixel. It shows Glenne skole and the houses along
  Fogdeveien and Ynglingeveien being built. Widerøe 103125 (1956) and 115412 – 115414 (20 July 1963) show the fields and
  the woods from the side. Which crops grew in 1964, and so the colours of the fields, are assumed from how dark they are.
- Houses outside the detailed areas come from today's map, and are kept if the photo of 1964 shows them. In December
  2026 the photo was also read square by square for houses that were missing. The extract of today's map ends 1.7 km
  west of the church, so nearly all houses at Skoppum were missing, and so were houses that have been torn down since.
  484 houses and sheds were put in, and 61 were taken out: some stood in the woods of 1964, and some had a wrong
  outline. Both lists are in `pipeline/config/houses-1964.json`. Outlines are measured in the photo or taken from
  OpenStreetMap (ODbL). Fourteen were moved up to four metres, because the roads of the model do not lie exactly as in
  the photo. Heights, windows and colours are assumed. Houses built between 1960 and 1964 cannot be told apart, except
  building sites. In the densest streets of Horten, and at the edge of the photo, a few houses may still be missing.
  In January 2027 the town west of Storgata and around Sollistrandsveien was read once more. There 77 houses from today's
  map were taken out, because the photo shows lawns, fields or trees in their places, and seventeen were put in or got
  a new outline. At (701, 1799) there was only a pit for a cellar. East of there, by the railway and the bay, four more were taken
  out, one got its smaller outline, and one in Rybergs gate was put in. The blocks between Lystlunden, Storgata and
  Karljohansvern (x 1070 to 1560, y 3550 to 3900) have about 200 houses in the photo that the model does not have yet.
- The five tracks at Skoppum were traced in the same photo, and checked against the laser heights.
- Stations: Borreminne 1994 pp. 71–77 and 2001 pp. 46–53, NSB's register of station buildings from 1990 (pp. 134–137 and
  338–339), and photos of Kjelsås station from about 1950 (Mittet, National Library, public domain). No picture from
  inside Horten, Borre or Skoppum was found. The upper storeys are closed.
- Station clocks and opening hours follow the real time in Norway. The slider only changes the light.

## Town hall

- Drawings by Kristofer Lange and Eirik Nustad, 31 March 1958, from the building archive of Horten municipality. Their
  measures are in `data/town-hall.json`. **The drawings themselves must not be published** before the rights are clear.
- No picture from inside was found. The furniture is assumed after council chambers in Vang (1954) and Moelv (1955), and
  offices of the time. That room 214 was the council chamber is concluded from a statement in 1970.
- Council in a horseshoe, first meeting there on 29 March 1960: Tønsbergs Blad, 30 March 1960, p. 5.

## Bus

- NSB ran it. Stops named in Gjengangeren: Horten station (1 June 1962, p. 7), Johan Riefs gate and Eik (24 September
  1962, p. 1) and Kirkebakken (9 September 1959, p. 3). Where the poles stood is assumed.
- The driver crept through the underpass at Glenne and used the horn (Gjengangeren, 21 January 1963, p. 4).
- The body follows photos of a Volvo B725 of NSB (Halvard Hatlen, CC BY-SA 3.0; Klaus Forbregd, CC BY-SA 4.0), and the
  inside one from 1957 (T. Lunde, Vest-Agder-museet, CC BY 2.0). Which bus ran here is unknown.
- History: Ø. S. Kjeldsen, Borreminne 2007, pp. 79–90.

## Ferry, and the harbours of Horten and Moss

- Own pages: [Roads, fields and shore](SOURCES-GROUND.md), [Horten](SOURCES-HORTEN.md), [Horten, house by house](SOURCES-HORTEN-HOUSES.md), [Tveten](SOURCES-TVETEN.md), [the gate to Møringa](SOURCES-MORINGA.md), [Langgrunn](SOURCES-LANGGRUNN.md), [The shore south of Steinbrygga](SOURCES-SOUTH-SHORE.md), [Kirkeenga and Gullerød](SOURCES-KJAER.md), [Vold](SOURCES-VOLD.md), [Steinsnes](SOURCES-STEINSNES.md), [Karljohansvern](SOURCES-KARLJOHANSVERN.md), [Møringa](SOURCES-MORINGA.md), [The ramparts and Vollen](SOURCES-RAMPARTS.md), [Løvøya and the islands](SOURCES-ISLANDS.md), [Sandeveien](SOURCES-SANDEVEIEN.md), [Skoppum](SOURCES-SKOPPUM.md), [Ra, Adal and the valley](SOURCES-ADAL.md), [Nykirke and Kopstad](SOURCES-NYKIRKE.md), [Falkensten and Selvika](SOURCES-FALKENSTEN.md), [Keisemark and Apenes](SOURCES-KEISEMARK.md), [Bastøy](SOURCES-BASTOY.md), [Gjengangeren](SOURCES-GJENGANGEREN.md), [Lystlunden](SOURCES-LYSTLUNDEN.md), [The canal](SOURCES-KANALEN.md), [Vestfold Bil & Karosseri](SOURCES-VBK.md), [Horten sykehus](SOURCES-SYKEHUSET.md), [Horten Bryggeri](SOURCES-BRYGGERIET.md), [Semb hovedgård](SOURCES-SEMB.md), [Shops and trades in Borre](SOURCES-TRADES.md), [The centre at Ra](SOURCES-RA.md), [Shops in Åsgårdstrand](SOURCES-AASGAARDSTRAND.md), [The hotels](SOURCES-HOTELS.md), [The petrol stations](SOURCES-PETROL.md), [The banks](SOURCES-BANKS.md), [The public buildings](SOURCES-PUBLIC.md), [Statues and memorials](SOURCES-MONUMENTS.md), [The old oaks](SOURCES-OAKS.md).
- Departures: advertisement of A/S Alpha, Moss Avis, 19 April 1960, p. 6. Assumed: which ship took which, the crossings
  at night, and the crossing time of 28 minutes.
- Bastø I: length and width from the register of ships, the rest measured in photos from 1964 and 1965 (Normann, National
  Library). The rooms inside, and the Bastø II of 1961: [The ferry](SOURCES-FERRY.md).
- Horten: ramp and waiting room as in photos from 1950 and 1966, the promenade as in two postcards in
  colour, from about 1958 and 1965 (Normann; the first as shown by «Horten før og nå»), and the rest from the aerial
  photos of 14 June 1954 and 18 May 1964 (©norgeibilder.no). Most other colours are assumed. The postcards show the lanes.
- The hydrofoil jetty in Horten (HORTEN-646): built in April 1964, in use from 1 May (Gjengangeren 16 and 18 April and
  2 May 1964, [Lokalhistoriewiki](https://lokalhistoriewiki.no/wiki/Hydrofoilb%C3%A5ter_i_Oslofjorden)). The jetty, the wider
  pier and the kiosk are measured in the aerial photo of 18 May 1964. The boat is measured in a printed photo of the 1960s,
  with the 20.75 m of the type PT 20 as the scale, and has the colours of Widerøe 147213 of 30 September 1964.
- Moss: measured in the aerial photo of 1960 (©norgeibilder.no). Stairs, towers, waiting house and posts look as in the
  film "Med Mossekråka på Mossebesøk" (1950s, Østfoldmuseene, youtube.com/watch?v=tc4Tf0eCnJw, 8:07), used only to look
  at. The pavilion follows a photo from the 1940s (National Library, NB_HS_47_01566), and the warehouse, the breakwater
  light and which way Bastø I lay the postcard "79 B 27. Moss" (Harstad, 1950s). Assumed: ramp, crane, kiosk, the
  words on the towers, and the colours of pavilion and warehouse.
- The rest of Moss, and Jeløya: houses on today's map (©OpenStreetMap contributors, ODbL) seen in aerial photos of 1955
  and 1960, with assumed heights and colours. Those that are gone are missing. Terrain: Kartverket, 20 m (CC BY 4.0).

## Assumed life and wear

Nothing here has a source: where cows and horses grazed, which chimneys smoke, where washing, bicycles and milk cans
stood, which cars drove by, how worn each house was, and which windows are lit. That the bell strikes is assumed. The panel "Hva er ekte?" says so to the visitor.

## Time of day

The sun follows its path over Borre on 20 August, in Norwegian standard time. The full moon is imagined. The sky is also
used for reflections, stored as RGBE; without that, everything turns black at night.
