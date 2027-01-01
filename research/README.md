# Borre3D: kildegrunnlag

Samlet 27. desember 2026. Åpne `index.html` for søkbart galleri. `katalog_samlet.csv` har kilde og lisens for hvert bilde.

## Mapper

| Mappe | Innhold | Kan brukes? |
|---|---|---|
| `01_fritt_public-domain` | Nasjonalbiblioteket (Widerøe-skråfoto, postkort, Wilse m.fl.), DigitaltMuseum, Commons, amtskart | Ja. Oppgi likevel fotograf og kilde. |
| `02_fritt_med_kreditering_CC-BY` | Kartverkets terreng- og overflatemodell, Riksantikvaren, Commons | Ja, med kreditering |
| `02b_…CC-BY-SA` | Commons, DigitaltMuseum | Ja, med kreditering. Bearbeidelser må deles med samme lisens. |
| `02c_ODbL_openstreetmap` | Dagens bygninger, veier og jernbane som vektordata | Ja: «© OpenStreetMap-bidragsytere». Avledede databaser må deles likt. |
| `02d_fritt_mot_kreditering_norgeibilder` | Skjermbilder av ortofoto 1947, 1954, 1960, 1964, 1986 | Ja, som skjermbilder, kreditert ©norgeibilder.no |
| `03_facebook_du-vet-du-kommer-fra-borre` | 139 bilder fra Facebook-gruppen, med katalog og lenker | Prosjekteier opplyser at vi har tillatelse. Fotograf og rettigheter er ikke avklart per bilde: avklar før publisering. |
| `03b_borreminne-2020_amundsen` | Fire bilder av Amundsens landhandel fra Borreminne 2020 | Avklar med Borre Historielag og fotograf før publisering |
| `03_uavklart_sjekk_foer_bruk` | Flickr-bilder merket «ingen kjente begrensninger» | Sjekk først |
| `04_begrenset_ikke-kommersiell` | DigitaltMuseum med NC-lisens | Til research. ND-bilder kan ikke bearbeides, altså ikke brukes som tekstur. |
| `05_kun_lenke_maa_avklares` | `KONTAKTER.md` | Nei, ikke før avtale |

## De viktigste kildene

1. `nb_wideroe_skraafoto/kirkebakken/19600719_Kirkebakken_002594.jpg` og `_002595.jpg`: to overlappende **fargebilder** rett over Kirkebakken. Datert 19. juli 1960 i arkivet, men frukttrærne blomstrer, så opptaksdatoen er trolig en annen.
2. Ortofoto 14. juni 1954 og 18. mai 1964 (`02d`): grunnplanen rett ovenfra på hver side av 1960. Drivhuset ved Kirkebakken er med i 1947, 1954 og 1964.
3. `kartverket_terreng/dtm1_samlet_…tif`: 4 × 4 km terreng med 1 m oppløsning. Gravhaugene vises tydelig.
4. `nb_bakkefoto_og_postkort` og Wilse/NVE i `digitaltmuseum`: fasader og veier i øyehøyde.

## Hva som finnes per periode for Kirkebakken

| Tid | Ovenfra | Skrått | Bakkenivå |
|---|---|---|---|
| ca. 1900–1930 | amtskart (grovt) | 1935 | postkort, Wilse, Riksantikvaren |
| 1947–1954 | 1947, 1954 | 1947, 1950, 1951 | postkort 1956 |
| ca. 1960 | 1964 | 1959, 1960 (farge), 1963 | enkelte |
| 1968–69 | – | 1968, 1969 | enkelte |

**Anbefalt målår: ca. 1960.** Da er dekningen best, og det finnes farger.

## Terreng

- Kilde: Nasjonal høydemodell, Kartverket (WCS), EPSG:25832, utstrekning Ø 581000–585000, N 6581500–6585500.
- `dtm` er bar bakke, `dom` er med hus og trær. Bruk filene som heter `samlet`.
- De åtte originalrutene er urørt. DTM-rutene i øst har 317 tomme fliser over sjøen som leses som tilfeldige tall. I de samlede filene er de satt til 0.
- Terrenget er **dagens**: hovedveien (som ser ut til å ligge der jernbanen gikk), båthavn og boligfelt må rettes tilbake etter 1954- og 1964-bildene.
- Lisens: CC BY 4.0, ©Kartverket ([vilkår](https://www.kartverket.no/api-og-data/vilkar-for-bruk)).

## Mangler og forbehold

- Ortofotoene er skjermbilder på ca. 0,4 m (kirkebakken), 0,2 m (1964, fire «naer»-bilder) og 1,6 m (oversikt) per piksel, og menyknapper dekker litt av kantene. Originalene har 0,1–0,25 m.
- Lisensene er det kildene selv oppgir. Uklare rettigheter hos NB for 1994–2002 er omtalt i `KONTAKTER.md`.
- Commons-bilder bredere enn 1920 piksler er stort sett hentet i 1920-versjon. Originaladressen står i `katalog_commons.csv`. Noen søk mot Commons feilet, så lista kan være ufullstendig.
- `katalog_nasjonalbiblioteket.csv` har også 3566 bilder som bare er katalogført (mest Horten by).
- Amtskartets år og blad er ikke fastslått.
- Skriptene i `_verktoy` kan kjøres på nytt og hopper over det som finnes.

## Tillegg 29.12.2026: gårdene i sør

- `02d…/skjermbilde_1960_sor_*.jpg`: 20 skjermbilder fra ©norgeibilder.no av prosjektet «Nøtterøy – Tjøme 1960», med Fagerlund, Vestmannrød, Fjugstad og Adalstjernet. Midten av bildene og meter per piksel står i `pilot/pipeline/config/south-photos.json`.
- `kartverket_terreng/dtm1_…_6580600_2400x1000.tif` og `dom1_…`: høydene sør for de andre rutene, hentet fra Kartverket (CC BY 4.0).

## Tillegg 27.12.2026: utvidelsen av piloten

- `02d…/skjermbilde_1964-05-18_utvidet_1–8.jpg`: nærbilder fra ©norgeibilder.no av Sandeveien, Gannestad, Herredshuset, stasjonen og Prestegården.
- Tegningene til Borre herredshus (Kristofer Lange og Eirik Nustad, 31.3.1958) ligger i `E:\backup\forskning\historie\borre\borre herredshus\`. De er ikke kopiert hit. Rettighetene må avklares før tegningene selv vises offentlig.
- Rettelser til Facebook-katalogen: fb_132 og fb_133 viser Borre stasjon, ikke Solbakken. fb_022 viser Solbakken sett fra kirkesiden. fb_085 gir farger på husene i Anker Knutsens vei (1960-årene). fb_084 og fb_086 viser fogdegården og låven på Gannestad.

### Dateringer
| Bygning | Datering | Kilde |
|---|---|---|
| Bautaen | avduket 17.5.1948, 2,5 m høy | Borreminne 2009 s. 54–55 og 2022 s. 59–66 |
| Solbakken, Kirkebakken 11 | før 1858; Hesselberg leide 2. etasje sist i 1940-årene | Borreminne 2021 s. 73–80, 2022 s. 60 |
| Fogdegården Gannestad | påbygd 1927, revet fra 24.8.1982 | Borreminne 2003 s. 30–42 |
| Aldershjemmet Gannestad | innviet mai 1964, ikke med i modellen | samme |
| Herredshuset | tegnet 1958, bygd 1958–60 | tegningene og brukerens opplysning |
| Esso | åpnet sommeren 1970, ikke med i modellen | brukerens artikkel |

### Plassering etter Kartverkets adresseregister (hentet 27.12.2026)
| Sted | Adresse | gnr/bnr |
|---|---|---|
| Solbakken (Hesselberg) | Kirkebakken 11 | 14/3 |
| Vassbånn (våningshus og låve; «Vasmarken» i stedsnavnregisteret) | Kirkebakken 7 | 14/1 |
| Vadlatun | Kirkebakken 3 | 14/6 |
| Prestegården | Birkelyveien 1–3 | 15/83, 15/1 |

At Vassbånn er gården på Kirkebakken 7, er en slutning: brukeren kaller den Kirkebakkens eldste gård, og Borreminne 2002 s. 33 plasserer «den gamle gården ved siden av Vadla». Må bekreftes.

Husformene er sett i Google Street View (september 2022 og 2026). Bildene er bare brukt som referanse og er ikke lagret eller gjengitt.

Prestegården: Widerøe 24.6.1959 (128831, NB, falt i det fri). Kiosken: fb_092 og 1964-kartet, lokalt punkt (−141, −211). Brukeren opplyser at kiosken sto der i 1960, og at stasjonen var rød.

## Tillegg 27.12.2026: Borreparken, Steinbrygga og Borrevannet

- Omriss av Borrevannet (OSM 10579677) og Adalstjern (29431943): ©OpenStreetMap-bidragsytere, ODbL.
- Terreng i 10 m rundt vannet: Kartverket, DTM10 (WCS), CC BY 4.0.
- Steinbrygga: steinene fra tanksperringen ble flyttet til stranda i 1945 og kjøpt av kommunen 1.5.1948 (Borreminne 2006 s. 26–27, 2016 s. 109–115).
- Ytre molo ved Steinbrygga: med i kartet fra 1964, ikke i 1954. Brukeren mener den sto der i 1960; tegnet inn 27.12.2026.
- Gravfeltet: Borreminne 1991 s. 37–47. Haugnumrene er ikke koblet til haugene i modellen.
- Adresseregisteret gir Kirkebakken 7 for Vassbånn, 3 for Vadlatun og 11 for Solbakken.

## Tillegg 27.12.2026: jernbane og landskap
- `02d_…/skjermbilde_1964-05-18_landskap_*.jpg`: 13 utsnitt fra Norge i bilder (prosjekt 4437). De sørligste har moderne fargebilder der 1964 mangler.
- El 1: foto Svein Sando 1971, Wikimedia Commons `File:El1.2005-710331.jpg`, CC BY-SA 4.0. Brukt som forelegg.
- Norsk Jernbanemuseum på DigitaltMuseum (Ulf Arne Berntsen, 1967–1977): merket «Contact owner». Bare brukt som forelegg, ikke gjengitt.
- Widerøe 115416–115423 (1963) viser bebyggelsen lenger nord langs Raveien, ikke Kirkebakken, selv om filnavnene sier Borre.

## Tillegg 28.12.2026: Horten, Skoppum, Herredshuset og rutebilen

- Flyfotoet fra 18. mai 1964 (©norgeibilder.no) er brukt helt til Horten og Skoppum. Høyder: Kartverket, CC BY 4.0. Gater: OpenStreetMap, ODbL.
- Widerøe (NB, falt i det fri): 002601, 002602, 002509, 002606–8, 104620, 104629, 104630, 115424–7, 032471-B, 032460, 128831, 128832 og 66106, 103105 (toalettene i Borreparken, 1954).
- Avganger fra Horten med tog og buss: Gjengangeren 25. mai 1960 s. 7, og de samme 1. november. Andre avisfunn står i `pilot/docs/SOURCES.md`.
- Rutebilen ble drevet av NSB. A/S Horten Standard kjørte til Fossan, og Paulsen til Åsgårdstrand (lysegul med grønn stripe). De er ikke med i modellen.
- Herredshuset: kasserer og ligningskontor fra 12. oktober 1959, bibliotek fra 17. november 1959 (tirsdag og fredag 19–21), første møte i kommunestyresalen 29. mars 1960. Bilder fra innsiden er ikke funnet.

### Borre kirke innvendig

- `02…/nb_riksantikvaren_olden/borre-kirke-interior/`: Anna-Margrete Oldens lysbilder fra 1964 og 1974, CC BY. Utsnitt er brukt som overflater i modellen.
- `01…/riksantikvaren_borre-kirke-interior/`: negativer fra 1920-årene, falt i det fri. Taket i koret, Peter, hvelvet under orgelet og figuren i nisjen er hentet herfra.
- `02b…/commons/borre-kirke-interior_2021/`: Wolfmann, CC BY-SA 4.0. Bare brukt som forelegg.
- Restaureringen 1927–28: Borreminne 2009 s. 44–53.

### Klipp det kan være verdt å spørre eierne om
Ingen av disse er lastet ned eller brukt. (Volvo B615 fra 1964, kanalen Stoppested, https://www.youtube.com/watch?v=C4hBCoeT9f0, er i bruk etter avtale.)
- MrA327: https://www.youtube.com/watch?v=gDn8nuif3Yc
- `02d…/1964_horten-skoler/`: skjermbilder fra Norge i bilder, prosjekt 4437 (Vestfold 1964), av Horten folkeskole og «Den røde». Flisen `folkeskolen1` er tegnet etter dem.
- `02d…/1986_horten-hoyere-skole/`: skjermbilder fra Norge i bilder, 1986 (prosjekt 4505) og 2007, av gården ved Horten høyere skole. Plassen til «Drikkende gutt» er lest av i det første. `extents.json` gir nordvesthjørnet i modellens meter og meter per piksel.
- `02d…/1964_apenes/`: tre skjermbilder fra Norge i bilder, prosjekt 4437 (Vestfold 1964), av bensinstasjonen på Apenes og husene omkring, 0,1 til 0,4 m per piksel. `extents.json` gir nordvesthjørnet i modellens meter og meter per piksel.
- `02…/kartverket_terreng/{dtm1,dom1}_utm33_241900_6596180_600x400.tif` og `dtm1_utm33_241900_6596180_660x400.tif`: terreng ved Apenes, fra Kartverkets WCS. Den siste når lenger øst, til Lykkebrønnen.
- `02d…/1964_solhoiden/`: seks skjermbilder fra Norge i bilder, prosjekt 4437 (Vestfold 1964), av Solhøiden Turisthytte og bakken mot Nykirke, 0,2 til 1,6 m per piksel. `extents.json` gir nordvesthjørnet i modellens meter og meter per piksel.
- `02…/kartverket_terreng/{dtm1,dom1}_utm33_238600_6597350_900x700.tif` og `dtm10_utm33_237800_6597200_270x140.tif`: terreng ved Solhøiden, fra Kartverkets WCS.
- `02d…/1960_notteroy-tjome/`: 80 skjermbilder fra Norge i bilder, prosjekt 4439 (Nøtterøy - Tjøme 1960), fra Glenne til sør for Åsgårdstrand, 0,33 og 0,66 m per piksel. `*_extents.json` gir utstrekningen til hvert bilde i UTM33. `1964_vestfold/` har seks bilder av Glenne fra prosjekt 4437, der 1960 mangler.
- `02c…/osm_borre_asgardstrand_sor.json`: veier, bygninger og kystlinje fra OpenStreetMap (Overpass), bbox 59.338,10.435,59.388,10.49.
- `02…/kartverket_terreng/{dtm1,dom1}_utm32_{581000,583000}_{6578500,6580000}_2000x1500.tif`: 1 m terreng og overflate mot Åsgårdstrand, fra Kartverkets WCS.
- `02d…/1954_horten-havn/` og `02d…/1960_moss-havn/`: skjermbilder fra Norge i bilder til fergeleiene, med Moss 1960 (prosjekt 4788) og Moss – Rygge – Råde – Fredrikstad 1955 (prosjekt 2596) for Jeløya. `*_extents.json` gir midten av hvert bilde og meter per piksel.
- `02d…/1964_karljohansvern/`: 15 skjermbilder fra Norge i bilder, prosjekt 4437 (Vestfold 1964), av Karljohansvern og øyene utenfor, 0,4 og 1,6 m per piksel. `extents.json` gir nordvesthjørnet i modellens meter og meter per piksel.
- `02…/kartverket_terreng/{dtm1,dom1}_utm33_243600_{6594830,6596430}_1700x1600.tif`: 1 m terreng og overflate på Karljohansvern, fra Kartverkets WCS.
- `02c…/osm_karljohansvern_oyene.json`: bygninger, veier og kystlinje fra OpenStreetMap (Overpass), bbox 59.415,10.43,59.465,10.53.
