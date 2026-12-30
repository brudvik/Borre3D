# Sources for Bastøy, Rødskjær and Østenskjær

What the model shows on the island and the two skerries, where it is from, and what is assumed. The buildings have files
of their own in `pilot/data/bastoy`, and the ground comes from the step `bastoy`.

## Ground, roads and woods

- **Aerial photo of 18 May 1964** (©norgeibilder.no, Statens vegvesen, Kartverket and NIBIO): roads, paths, yards, fields,
  the avenue from the quay, the orchards, woods and ponds are traced in it. It has 0.17 m for each pixel at the school, the
  quays, the lighthouse and the skerries, and 0.66 m elsewhere.
- **Laser heights** (Kartverket, CC BY 4.0): the ground is today's. The breakwaters by the two quays, the sports ground
  in the woods and the larger basin that the pond has become are of later years, and are taken away.
- **The shore** is where the laser finds it. Where the photo shows that sand and reeds have moved it since 1964, in the
  bays in the west and at two places in the north, it is drawn after the photo.
- **The seabed** is assumed: it slopes evenly down to six metres.
- Which trees stood where follows the dark tops in the photo. There are more trees in it than the model can carry, so the
  middle of the woods is thinner than it was. Kinds and heights are assumed.
- **Fences**: the lines are the borders of the fields in the photo. That they were of wire is assumed.
- That the roads were gravel is assumed from their light colour in the photo.
- **Power lines** along the roads: poles are seen in Widerøe's photos of 1951, 1957 and 1965. Not every pole can be made
  out, so the distances between them are evened out.

## Buildings

- **Where they stood** is from the aerial photo of 18 May 1964. It leans, so a roof lies some metres north of its walls.
  Houses that still stand have their floor plan from today's map (OpenStreetMap), moved 2.4 m north to where the laser
  finds the roofs, and their heights from the laser (Kartverket).
- **Walls, windows and colours** are from Widerøe's oblique photos at Nasjonalbiblioteket, all in the public domain:
  BK-4027 (1947), 032159 and 032160 (16 June 1951), 087685 (15 July 1955), 106316 (25 May 1957), 157699 and 157700 (in
  colour, 9 August 1965), and 204252 and 204253 (in colour, 1970). The colours are thus from the year after the day the
  model shows.
- **When they were built, and what for**: Statsbygg's
  [protection plan](https://www.regjeringen.no/contentassets/695c67b222954b6c95555a10a5af3e6b/03_katalog/kriminalomsorgen/bastoy_fengsel.pdf)
  for the prison that is there now, and
  [lokalhistoriewiki.no](https://lokalhistoriewiki.no/Bast%C3%B8y_skolehjem) (CC BY-SA 4.0).
- **The barn** was going up on 15 July 1955, when only the roof trusses stood. The one before it was gone by 1951.
- **Fram and Fjordgløtt** are gone. The plan says that Fram was the twin of Solvang, and one of the two houses in the
  photos looks like Solvang. That is how the model tells them apart.
- **A house that is left out**: north of the road from the quay, at (3577, −42), the photo shows cleared ground. In August
  1965 a new house stood there.
- **The administration building** (BASTOY-001) is drawn by hand. The roofs are measured in the laser scan, and the bands,
  windows and doors in the photos of 1947, 1951, 1965 and 1970 and in those of the protection plan, which are not in the
  project. The dining hall follows a photo in the plan: the grey squares on the floor, the square columns and the
  colours. Where it was on the ground floor, the tables and the hatch are assumed.
- **The church and school** (BASTOY-002) is drawn by hand from the same photos. The floor plan in the protection plan gives
  the rooms: classrooms, a corridor and the stairs on the ground floor, and the gymnasium in the wing. The church is
  upstairs. Its posts, ceiling, pews, altar and pulpit follow newer photos in the protection plan. The desks, the
  equipment in the gymnasium, the organ and the hymn numbers are assumed. The lower part of the windows in the
  gymnasium was covered between 1951 and 1965, and they are shown whole.
- **The quays**: the protection plan quotes reports from 1913, 1932 and 1958. The northern quay was 35 x 10.5 metres, 11 of
  them on timber. The old quay in the south had a fill of stone with rails, and a breakwater of concrete. The new one
  between them, with a shed for the boats, was reported in 1958. The outlines follow the photo of 1964, the heights the
  laser scan, and the looks the colour photo of 1965, which also shows that what looks like a jetty in the south was a
  black barge. The booms, the crates, how the decks were nailed, and the walls of BASTOY-032 are assumed.
- **The cutter** (`src/boats`): the reports tell of a motor cutter, and of a new one bought in 1937. The one in the model is
  measured in the photo of 18 May 1964, 9.4 metres long, by the new quay. Her dark hull and grey-green house are from 1965. Her fittings, the timetable, where she lay in Horten and the way over the fjord are assumed. She lies on the side
  where the visitor is, and leaves when the visitor has come on board.
- **The lighthouse**, BASTOY-034 (`src/bastoy/lighthouse*.js`): the outlines follow the laser scan, the map and the photo of 1964. The looks follow Widerøe's colour photo of 1970 (204253) and three photos on Wikimedia Commons: S-1602U1-017 from
  the first years (Riksarkivet, public domain), one from 2002 (Svend Aage Madsen, CC BY-SA 4.0) and one from 2012
  (CC BY 3.0). The history is from Lokalhistoriewiki, Store norske leksikon and the Norwegian Wikipedia, which disagree on
  the height of the tower. The model follows the photos, about 10.5 metres up to the gallery. The rooms, the stairs and the
  lens are assumed, and so is that the red parapet had come by 1964.
- **The shore by the lighthouse**, BASTOY-035 and BASTOY-036 (`lighthouse-shore.js`, `lighthouse-fence.js`): places from
  the photo of 1964, and looks from 1970. The rails and the crane on the jetty are seen in newer photos. Store norske
  leksikon tells that a high fence with barbed wire kept the pupils of the school out. Its line is assumed.
- **The light on Østenskjær**, BASTOY-037 (`skerry-light.js`): the measures are from photos of 2001 (Svend Aage Madsen,
  CC BY-SA, Lokalhistoriewiki) and 2023 (listoflights.org, looked at only), set against the laser scan. The aerial photo of
  1964 shows other paint than today: white, with a dark stripe down the middle of the side, and a pale roof. When it was
  built is not found. A small pale hut, BASTOY-038, stood north of it in 1964 and is gone today.
- **The lights at night** (`shore-lamps.js`): the light on Østenskjær goes out for a moment every sixth second, and that on
  Bastøy three times in ten seconds, as today (ibiblio.org, Lighthouses of Norway). What they did in 1964 is not found, and
  the red and green sectors are left out.
- **The rock of the skerries** (`src/shading/rock-ground.js`): the photo of 1964 shows where rock, heather and bushes were on
  Østenskjær, and that the cracks run from west to east. The colours are from the photos of 2001. Lichen and small cracks are
  drawn by the shader.
- **The motor boat at Steinbrygga** (`src/boats/motor-boat*.js`): one that the visitor can drive. The photo of 1964 shows
  boats of her size there, but she is no particular boat. Her paint, fittings, speed and berth are assumed, and the sound of
  the engine is made by the program (`src/sound/boat-engine.js`).
