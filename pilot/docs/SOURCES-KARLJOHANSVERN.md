# Sources for Karljohansvern

What the naval base in Horten is built from, and what is assumed. The ground is in
`pilot/pipeline/config/karljohansvern.json`.

## The photos

- **The vertical aerial photo of 18 May 1964** (©norgeibilder.no) gives the place, the size and the shape of every roof,
  the shore, the quays, the docks, the roads and the ships of the very day that the model shows.
- **Colour photos by Widerøe**, in the National Library of Norway and in the public domain, give the colours, the walls and
  the windows: 181760 and 181761 (7 September 1967), 176043, 176044 and 176046 (8 June 1967), 179711 and 179712 (1967),
  191466 to 191474 (6 June 1969), 203310 to 203314 (1970) and 162182 (1965). They are three to six years younger than
  the day of the model, so what the photo of 1964 does not show in them is left out.
- **The laser heights of today** (Kartverket, CC BY 4.0) give the ground and the height of the houses that still stand.

## What was written

- Borreminne 2001, pp. 35–45, on Citadellet: <https://www.borreminne.com/article/204-citadellet>.
- Borreminne 2018, pp. 92–131, «Marinebyen Horten»: <https://www.borreminne.com/article/494-marinebyen-horten>.
- Borreminne 2016, pp. 46–50, life in the barracks: <https://www.borreminne.com/article/454-brakkeliv-minner-fra-karljohansvern-1940-1950-ara>.
- Borreminne 2001, p. 70, on Steindokka: <https://www.borreminne.com/article/209-arets-nyheter-i-gjengangeren-fra-1851-og-i-50-ar>.
- The years of the docks are in B. Stamsø, «Skipsbygging på Horten gjennom 150 år» (1968):
  <https://urn.nb.no/URN:NBN:no-nb_digibok_2012100106077>.
- The regulations that protect the buildings, with their numbers and years:
  <https://lovdata.no/dokument/LF/forskrift/2006-05-31-588>.

## The ground

- The step `karljohansvern` also makes the strip from the canal to Øvre vei, x 1860–2330 and y 4296–4646, which the step
  `lystlunden` made before. `lystlunden` still gives the edges of the water in the canal.
- The sea front between the canal and the magazines, with its small boat harbour, is traced in the photo of 1964. The heights of
  its deck, 1.9 and 2.6 m, are estimates from the laser heights of today.
- The yard blew up Citadellet and the rock below it in 1971. The rock is made again after its outline and its shadow in the
  photo of 1964. Its height, 10.5 m above the sea, is an estimate.
- The quays and the shore are those of 1964. The land north and west of them was filled out later.
- Which quays were of granite is assumed from their age: those around the basin and Steindokka are from the 1800s, and the
  ones in the yard from after the war.

## Horten church (KARLJOHANSVERN-001)

- The outline is from the map, and the heights of the ridges, the tower and the spire from the laser heights of today. The
  windows, the buttresses, the portal and the steps of the gables are measured in two photos from April 2006 by Harald
  Hansen (Wikimedia Commons, public domain), and compared with Widerøe 176046 from 1967 and a colour photo by Normann from
  after 1958. The canopy over the door, the terrace and the lamps in front are from later, and are left out.
- Inside, the form is from Store norske leksikon and from Baggethun, «Horten: ladested og by», p. 144: ten bundles of
  wooden shafts, arches with pierced ornament along and across, galleries with trefoils, a low sloping ceiling, and a vault
  with ribs over the choir. No photo from the inside is free to use, so all measures there are fitted to the walls. The
  painting on the altar is drawn in broad strokes after the motif.
- Assumed: the lamps, the place of the ship model, the colour of the walls, and in which bay the door from 1904 is.

## Citadellet (KARLJOHANSVERN-002)

- The outline, the moat, the courtyard, the tower and the house of concrete on the roof are measured in the aerial photo of
  18 May 1964. The heights are from Wilse's photo from 1903 (Wikimedia Commons, public domain), checked with two photos from
  the 1950s and one from 1962 (Commons, CC0 and public domain), and with Widerøe 181761 from 1967, which gives the colours.
- The thickness of the walls and the roof, the depth of the building, the number of gun rooms (14) and of loopholes (76 and 13
  that are only niches, and 27 in the parapet), and the height of the parapets are from Borreminne 2001, pp. 35–45.
- Assumed: how the rooms behind the guns were divided, the stair in the tower, the rails and lamps, what the small houses
  were, the place of the saluting guns, and that all rooms were empty.
- The pit for the moat is cut out of the ground in `src/ground/build-ground.js`, and the visitor is kept from its edge.

## The barracks (KARLJOHANSVERN-003 – 008)

- The outlines are from the map of today, compared with the aerial photo. The fire walls, the chimneys and the houses in the
  yards are measured in the photo. The colours, the number of windows between the doors, the cornice and the steps are from
  Widerøe 176046 from 1967. The windows with four by five panes are from photos of 2007–08 (Jensens, Commons, public domain).
- The years are from the protection plan of the Armed Forces; Hortenleksikon and Borreminne 2016, pp. 46–50, tell of the life
  there and of the water closets in the wings from 1949.
- Assumed: on which wall the plate from 1829 hangs, the doors of the sheds, the windows of the wash-houses, and where the
  doors towards the yards are.

## Verftsporten (KARLJOHANSVERN-009)

- The front is measured in a photo by Jensens from 2008 (Commons, public domain), with the gable of the laser model as the
  scale: wings of 9 m, a middle part of 12 m. How far the arcades stand out is from the photos below, and not from this one.
- In the aerial photo the gable of the north wing throws its shadow on the lower house beyond it, so the outline on the map of
  today, which is 37.7 m, covers a piece of that house too. The tower with a flat roof by the gable is there both in 1964 and
  in the laser model.
- The guardroom with the cell beside it is told of in Borreminne 454. Its place south of the gateway, and its furniture, are
  assumed. So is the front towards the yard.
- The south gable, the narrow arcade and the setts are from a photo of 1962, and the asphalt and the white pickets in Kaja
  Eides vei from one of the 1950s (both as shown by «Horten før og nå»). The main house is 13 m wide in the aerial photo. A
  low gatehouse that stood south of it in 1962 is gone there. The north gable and the words on the signs are assumed.

## The two magazines (KARLJOHANSVERN-010 and 011)

- The length and the width of Magasin A are in Hortenleksikon. The bays, the storeys, the blind arches, the gates, the hatches
  and the cornice are measured in Widerøe 181760 and 181761, with the heights from the laser model.
- Magasin B ends in a bare concrete gable where a third was lost in 1945. The low store behind it is in the photos from 1964
  and 1967. The side towards the yard is drawn like the side towards the basin.
- **The museum**: the white arches, dark beams, grey floor and deep windows are as in photos of its old department on Commons,
  which shows the exhibition room from 1864. Its place in the house, its size, the pictures and where each thing stands are
  assumed. What was on show in 1964 is not known.
- **Rap** is 18.2 by 2.4 m and shaped after a photo from 1873. That the long, narrow thing by the wall in the aerial photo is
  Rap is assumed, and so are the blocks below her and the colour.

## The boat harbour by Sykehusbrygga (KARLJOHANSVERN-012)

- The houses, the wall and the two jetties are measured in the aerial photo from 1964, and the roofs with the laser model. The
  cream walls, the red gable and the brick wall with light pilasters are in Widerøe 176046 from 1967.
- The large house is Det hvite hus, the laboratory of 1839. The photo from 2007 shows the front to the north, the raised
  floor behind, the red outhouse to the right and the brick wall behind to the left, and all of it fits this place. The
  front is drawn in `src/karljohansvern/white-house.js`.
- What the other houses were used for is not known. The protection plan names a shed for rowing gunboats from 1841 and a torpedo
  boat house from 1899 without a place, so neither name is used.
- The two cannons on the lawn are two short dark things in both photos. Their shape is assumed.

## The car park by Nedre vei (KARLJOHANSVERN-013)

- Every car is where one stands in the aerial photo from 18 May 1964, which was a Monday, and is light or dark as there. Makes
  and colours are assumed.
- The sheds along the wall, the two low buildings at the entrance and the long open shelter in the north are measured in the
  same photo. That the shelter was for bicycles is assumed, and so is the use of the sheds.

## The workshops between Nedre vei and Magasin A (KARLJOHANSVERN-014)

- Lengths, widths and heights are from the map and the laser model, and the shape of the roofs from the aerial photo of 1964.
- The white wall with tall windows, the pink tiles, the sheet roof with its strip of glass, the round chimney and the ochre
  house with a brick gable are in Widerøe 176046 from 1967. The sides that the photo does not show are assumed.
- No source that was read says what was made here.

## The yellow barracks and the school, Nedre vei 5 and 7 (KARLJOHANSVERN-015)

- Years and use are from the protection rules of 2000 and Hortenleksikon; that the barracks came from Fredriksvern is in
  Borreminne. The colours are in Widerøe 176046 from 1967, and the south end, the link and the brick gable with its rows of
  windows in a photo by Jensens from 2007 (Commons, public domain).
- The attic window of the south gable and the white doorway in the corner follow that photo. The side towards the car park is
  behind trees in all photos, so its windows repeat the other side.

## The administration building, Nedre vei 4 (KARLJOHANSVERN-016)

- Built in 1920 by the protection rules of 2000. The front with its pilasters, two small pediments, stone doorway and arched
  door is drawn after a photo by Jensens from 2008 (Commons, public domain). Its width and height are from the laser model.
- The walls were pale grey in Widerøe 203311 from 1970, where the house is seen above the trees. They were green in 2008.

## The admiral's house and the red house (KARLJOHANSVERN-017 and 018)

- The two main houses of the farm Horten. The map from our time lies some metres east of the houses here, so they are placed by
  the laser model and the aerial photo of 1964.
- The admiral's house: the long side towards Øvre vei with the bay and the balcony, the north gable and the lower wing are in a
  photo by Jensens from 2007 (Commons, public domain). White walls and a dark roof are in Widerøe 176046 and 191467.
- The red house: the front with its white door and the glazed veranda are in the area plan of 2015, page 27. The colours are in
  Widerøe 191467 from 1969, where the roof is pale red.

## Gamle Horten, the stable and the sheds (KARLJOHANSVERN-019 and 020)

- Sources use the name for the whole yard of the old farm. The one-storey house by Øvre vei is taken to be the stable master's,
  and the two joined wings in the east the homes that were made in the barn. Which house had open galleries is not known.
- The house by Øvre vei is placed by the laser model: the outline in the map lies five metres too far east.
- Colours, roofs, dormers and the white doors are in Widerøe 176046 (1967) and 191467 (1969).
- The stable of 1859 is the tallest of the red buildings, with a gate and a hatch for hay in the north gable.

## The music corps' house, the brick house and Solbakken (KARLJOHANSVERN-022 and 023)

- The ochre house of 1838 with its wing, the corner gable and the lean-tos are in a photo by Jensens from 2007 (the sign on it
  has the inventory number 0056) and in Widerøe 176046 from 1967.
- The tall brick house between the two is measured in the aerial photo from 1964. It is in the photo from 1967 and is gone
  today. Its use is not known, and only the sides in the photo have known windows.
- The long shed north of the pond is in the aerial photo from May 1964 and gone in Widerøe 176046 from June 1967. Its colour and
  doors are assumed. The small brick hut on the lawn is in both.
- Solbakken: the gable and the long side with its seven rows of windows are in photos from 2007 and in the area plan of 2015.

## The houses in the wood by the canal (KARLJOHANSVERN-021 and 034 to 036)

- Measured by the laser model and the aerial photo of 1964. No source read tells their names, age or use.
- Nedre vei 3: pale walls and a yellow-grey roof in Widerøe 191467 from 1969.
- Nedre vei 1: a yellow gable with white trim and a brown roof with a pale strip, in Widerøe 203311 from 1970.
- Øvre vei 4 and 2: shape only. Trees hide them in the photos, and the colours are assumed.

## Tivoli (KARLJOHANSVERN-024 to 027)

- The area plan of 2015 says the homes at Tivoli were built for military people in the 1950s. All the houses here are in the
  aerial photo from May 1964. The year of each house is not known.
- Colours of the houses for two families are in Widerøe 191467 from 1969: dark brown, nearly black and one yellow, with pale
  brown roofs. The red of the two blocks is that of the plan's photo from 2015. The colour of the rows of four is assumed.
- The sides that no photo shows have assumed windows and doors.

## The parsonage and the houses of the officers (KARLJOHANSVERN-028 to 032)

- Measured by the laser model and the aerial photo of 1964. The colours, the dormers, the balcony and the columned porch are in
  Widerøe 191467 from 1969.
- The area plan of 2015 names the parsonage as one of the oldest groups of homes here, with a photo on page 27: pale walls, a hipped
  tile roof with a small dormer, a white picket fence and a gatepost of granite. Which side the photo shows is not stated.
- The names of the roads are those of today. Hortenleksikon says that Admiralveien is younger than 1964.

## The long barracks by Vollen (KARLJOHANSVERN-033)

- Measured by the laser model and the aerial photo of 1964. Yellow boards, a black roof, the door in the south end and the groups of
  windows on the east side are in Widerøe 191467 from 1969.
- The protection plan lists a one-storey barracks of 1840 that became a school for the corps in 1865 and later the mess «Carl Johan».
  This house fits that, but no source read says so.

## The naval yard: halls and houses (KARLJOHANSVERN-038 to 047)

- Places and lengths come from the aerial photo of 1964. Heights come from the laser model where the house still stands, and from the
  shadows where it is gone. Colours, windows, gates and roof lights are in Widerøe 181761 from 7 September 1967.
- Widerøe 181761 also shows what came after 1964 and is left out: the white roof on tall posts east of the machine works.
- The machine works was in use in 1950, and the erecting hall was 21 metres high (Maskin-Tidende 1955, quoted by
  sandefjordshistorie.no). The laser model gives 20.7 metres for the tall part today.
- The use of most of the smaller houses is not known. The cards say so.
- `src/karljohansvern/yard` draws the windows with small panes, the roof lights, the arched roofs and the gates.

## The ships, the slip and the cranes (KARLJOHANSVERN-048 to 052)

- The aerial photo gives the place, length and width of every ship. Stamsø (1968, pp. 299–305) tells what the yard had in
  hand: HARRY BORTHEN was named in the dock in April 1964, OSLO was afloat from 17 January, and the first section of
  TRONDHEIM was set down the same day. Only HARRY BORTHEN is certain. The others are called probable on the cards.
- The ship in the old dock (62 by 10 m), the tanker at the west quay (about 160 m) and the small craft have no name.
- The guard ship by the south quay fits the Andenes class: 56.8 by 9.3 m, three ships taken over in the same weeks.
- The colours of the cranes are from Widerøe 181761 (1967). Hull colours, decks and deckhouses are assumed.

## Ekserserhuset (KARLJOHANSVERN-055)

- OpenStreetMap puts the name on the school building. The drill hall is the long house with the trees along its south side:
  the gable, the slope of the roof and the width of 18 metres fit it, and no other house there.
- The map of today lies about 5 m east and 5 m south of the house in the aerial photo of 1964. The photo is followed.
- The wing and the gymnasium to the north (1955): sizes from the aerial photo, the front from a photo of 1973 from the Facebook page
  «Horten Før og Nå», used with permission. The east and north sides are assumed.
- The gable towards the west is from the photo by Jensens (2008). Heights are from the laser model: 5.1 and 10.1 m.
- The hall, the blackboard in the window and the wall bars are from Borreminne 2020, p. 192. What is assumed is on the card.

## The school (KARLJOHANSVERN-056)

- Places are from the aerial photo of 1964 and heights from the laser model. The roofs of 1964 had other ridges than those of
  today: a gable roof between the two wings, with a flat roof to the east of it. The photo of 1964 is followed.
- The front to the south is from two photos: Widerøe 176046 (1967) shows four windows in the gabled bay to the west, and the
  photo by Jensens (2008) shows the eastern bay with three windows, the corner, the relief and the fence.

## The barracks of 1952 and the crew barracks (KARLJOHANSVERN-057 and 058)

- Both are measured in the aerial photo of 1964. The crew barracks west of the school are gone today, so their heights come
  from the length of the shadow: the school beside them is 9.2 m to the eaves, which gives about 6.8 m.
- Colours and windows are from Widerøe 179712 and 191466, which show the side towards the bay.

## The jetties by the school (KARLJOHANSVERN-059)

- Jetties and boats are measured one by one in the aerial photo of 18 May 1964: eighteen on the water and eight on land.
- The kinds of boats and their colours are assumed after Widerøe 179712 and 191466.

## The building with a flat roof by Nedre vei (KARLJOHANSVERN-083)

- Seen only on the aerial photo of 1964: about 34 by 19.5 m, a light flat roof, and a shadow of 3.8 m to the north. The
  Samfund nearby throws 7 m from an eave of 8.1 m, which gives 4.3 m here.
- The place is level on the laser heights of today, in a slope. OpenStreetMap has nothing there.
- Searched without result: Hortenleksikon, Borreminne, the protection orders and the area plan of 2015.

## Sykestua with the old isolation hospital (HORTEN-369)

- The long wing is drawn after the photo by Jensens of 2007: three kinds of windows, the plinth and six grey chimneys. The
  aerial photo of 1964 shows three low parts on the north side, which fit the three entrances in Hortenleksikon.
- Hortenleksikon says 1918 and that the hospital came after the Spanish flu. The protection order says 1918–24, and that the
  wing with wards is from 1952.
- The green of the newer wing is as Hortenleksikon tells of it today. Its windows are assumed.

## The house at Vollveien 2 (KARLJOHANSVERN-037)

- Measured by the laser model (the eastern half is under trees) and the aerial photo of 1964. Pale walls, a brown roof and two
  windows in each storey to the road are in Widerøe 176046 from 1967. No written source was found.

## The garage along Nedre vei (KARLJOHANSVERN-086)

- The roofs are measured by the laser model: a hipped roof of 27.5 by 10.8 m in the north, and a roof that rises from the yard to the
  road in the south. The pilasters are drawn in `src/karljohansvern/long-garage.js`. The aerial photo of 1964 shows the same outline.
- The wall to the road is drawn after the photo by Jensens of 2007. The ivy and the young trees in it are left out. The large
  crowns along the road are on the aerial photo.
- No source was found for the year or the use. The gates to the yard are assumed.

## The steel store behind the old smithy (KARLJOHANSVERN-090)

- Every stack is measured in the aerial photo of 18 May 1964, turned along the rows, and the heights are worked out from the
  shadows. So are the beds by the plate hall and the stacks south of the long black shed.
- The ochre shed stands in Widerøe 176044 of 8 June 1967, which gives its walls, windows and roofs. In 181761 of 7 September 1967
  only the floor is left. The crane with the lattice arm in both is not in the photo of 1964, and is left out.
- Which kind of steel lay in each stack is assumed. The photos show beams and bars, and some plates on edge.

## The bicycle roofs behind the main office (in the card KARLJOHANSVERN-046)

- Ten of them are in the aerial photo of 1964. Widerøe 181760 and 181761 (1967) show that they were open, with low roofs on posts.
  The low addition to the west wing and six more roofs, two of them or more with walls, came between 1964 and 1967.

## The store of buoys north of the Citadel (KARLJOHANSVERN-091)

- The jetty, the hut at its end, the boat, the lighter and each round thing on the grass are in the aerial photo of 1964.
- Widerøe 176044 (8 June 1967) shows that the round things are mooring buoys, with the hole for the chain. It also gives the winch,
  the black hut, the brown shed, the white shed and the red hut. That the things of 1964 were buoys too is assumed.
- A second lighter at a pale buoy lies 100 m further out in the photo of 1964. The dark fields on its deck are drawn as hatches,
  which is assumed.

## The pond and the wall by the school (in the cards KARLJOHANSVERN-022 and 056)

- Both are measured in the aerial photo of 1964. The bank of sand and the two trees are in Widerøe 176046 of June 1967.
- The shadow of the wall gives a height of about 2.5 m. That it was of brick, and the gate at its east end, is assumed.

## The docks

- **The large dock** was begun in the autumn of 1959 and was in use in the spring of 1962. It measures about 231 by 36 m in
  the photo of 1964. The depth is from the laser heights of today.
- **Steindokka** was finished in 1861, of granite, and was made 35 m longer in concrete in 1947–51. The steps in its sides,
  the stairs and both gates are assumed.
