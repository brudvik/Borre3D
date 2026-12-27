# Kirkebakken 1960 – pilot

`index.html` er hele modellen i én fil. Dobbeltklikk for å åpne den; den trenger ikke nett.

- `kilde/` – kode (`kode.js`), side (`mal.html`) og data. `python kilde/bygg.py` lager `index.html` på nytt.
- `verktoy/` – skriptene som målte kamera, hus og farger fra flyfotoene. De er arbeidsskript med stier fra byggingen (`pil/…`), og må tilpasses før de kjøres et annet sted.

Kirkebakken dekker 830 × 700 meter (`omr.py`). Borreparken og Steinbrygga er et eget område på 750 × 1030 meter (`park.py`). Borrevannet og landet rundt vises, men der kan du bare fly.

Rekkefølge i `verktoy/`: `mos.py` (kartet fra 1964) → `hus.py` (hus målt i fotoene) → `nyhus.py` (hus utenfor fotoene) → `vei.py` + `tekst.py` (veier og bakke) → `vegmaske.py` + `veg.py` og `veg64.py` (busker og trær) → `scene.py` → `park.py` → `register.py` → `fasade.py` → `kilde/bygg.py`.

Herredshuset, stasjonen, Solbakken, Vassbånn, Vadlatun, Prestegården, kiosken, kirkeporten og bautaen er tegnet direkte i `kode.js` (funksjonen `nybygg`). Parken og brygga ligger i `nypark`. Kildene er `verktoy/kode_mal.js`, `nybygg.js`, `skarp.js`, `jernbane.js` og `klikk.js`; `kode.js` er de fem slått sammen (`lag.sh`).

Lys, himmel, grus og glød ligger i `kilde/fx.js`. `veimaske.jpg` (fra `vei.py`) sier hvor det er grus og asfalt, `glod.jpg` (fra `fasade.py`) hvilke vinduer som lyser.

Direktelenke til et ståsted: `index.html#@x,y,kompassretning,blikk opp`, for eksempel `#@199,186,95,4`.

Koordinater: meter fra UTM33 (242100, 6591430), x mot øst og y mot nord.

Målt, antatt og kilder: se «Hva er ekte?» i modellen.
Kreditering: Widerøe / Nasjonalbiblioteket (falt i det fri), ©norgeibilder.no, ©Kartverket (CC BY 4.0), A.B. Wilse / Norsk Folkemuseum (forelegg for kirken).

### Kirken, krysset og parken (27.12.2026)
- **Kirken:** takmål fra Kartverkets overflatemodell (dom1). Vinduer, dører, rundvindu, tårnplass og gjenmurt dør fra NB-fotoet «Borre kirke, eksteriør» A078-0005 (1950) og 00340 (1952).
- **Glassmaleriene:** `kirkeglass.jpg` er laget av bildene i `E:\backup\forskning\historie\borre\borre kirke` (Kristine Aas Frøysas oppgave). Rekkefølge fra vest: Israels historie, Jesu liv, Josef/Samuel/Moses/Jesaja. **Må avklares før modellen legges ut offentlig:** både bildene og Sverre Pettersens glassmalerier (1927) kan være vernet.
- **Krysset:** `BRO` i `vei.py` er det brolagte feltet mellom Raveien og Sandeveien. Det ligger i blåkanalen i `veimaske.jpg`.
- **Parken:** `PARK` og `RING` i `vei.py` er de fem hellelagte gangene og ringen. Hellene selv ligger i `nybygg.js`.

### Husregister (27.12.2026)
- Alle 181 objekter har et fast nummer, `BORRE-001` til `BORRE-181`. `kilde/data/husregister_id.json` styrer numrene. **Slett eller endre aldri linjer der**; nye hus får neste ledige nummer.
- Det vi vet om hvert hus, skrives i `I` i `verktoy/register.py`. `husregister.csv` er samme liste for Excel.
- `index.html#BORRE-007` stiller deg foran huset og åpner kortet.
- Adressene er dagens, fra Kartverkets adresseregister.

### Styring
- Gå: W A S D eller piltaster, Shift for å løpe. Fly: F eller knappen «Fly». Du flyr dit du ser, mellomrom går opp, C går ned, og farten øker med høyden.

### Veimaska
- `veimaske.jpg` og `parkmaske.jpg` er avstand til veikanten: rød = grus, grønn = asfalt, .5 = kanten, full skala 3 m. Blå = hjulspor, og brostein i krysset.
- `scene.py` flytter trær, stolper, hekker og gjerder ut av veien. Bilene får stå.

### Hus, jernbane og landskap (27.12.2026)
- **Husene:** `skarp.js` tegner vegger, vinduer, dører og tak som geometri. Tabellen `SP` sier hva som er lest av i bildene fra 1960; `auto()` setter antatte vinduer på sider uten bilde. Fotoutsnittene (`atlas.jpg`, `glod.jpg`) brukes ikke lenger og er byttet med tomme bilder.
- **Jernbanen:** `jernbane.js` har spor, master, kontaktledning, plattform, planovergang og tog. Togets ruter i husregisteret ligger i `tog.json`; de må oppdateres hvis toget flyttes.
- **Landskapet:** `land.py` kjøres etter `park.py` og før `register.py`. Den setter sammen skjermbilder fra 18. mai 1964, farger dem og plasserer trær og rundt 400 hus. Den fyller også skjæringen til dagens vei ved planovergangen. Den leser kopier av `vidde.jpg`, `ytre.jpg`, `bakke.jpg` og `park.jpg` fra før kjøringen (`land/*_for.jpg`); lag nye kopier når `scene.py` eller `park.py` er kjørt på nytt.
- **Stasjonen:** gul med hvite vinduer i 1960, malt om senere (lokalkunnskap og fargebilder fra 1967–1977).
- **Toget:** står langs plattformen. Flyttes med `mid` i `jernbane.js`; kjør så `tog.sh` og `register.py` for å oppdatere klikkrutene.
- **Flaggene:** `flagg()` i `jernbane.js` regner ut duken for hvert bilde. `flagg.sh` tester at de beveger seg.
- **Start-støtten:** `stotte.py` retter opp brukerens egne nærbilder (fb_147, 149, 150). Støtten er senere flyttet; plassen i 1960 er lest av 1964-fotoet.
- **Moloen:** `bryggelinje` og `mololinje` i `park.py`, etter 1964-fotoet. Brukeren mener den sto der i 1960.
- **Jordene nord for banen:** `f60.py` retter opp fargebildene fra 1960, og `land.py` bruker dem til å skille bar åker fra grønt.
- **Kirketårnet:** hult, med to åpne lemmer i hver åpning (`AAPEN` i `kode_mal.js` er vinkelen). Klokka er fra Olsen Nauen 1846, 100 kg (støperiets klokkeliste). Mål og oppheng er anslått. Klokka fra 1807 (Borger Riise) er ikke tegnet.

### Toppstripa, kompasset og tida (27.12.2026)
- Alle knappene ligger i `nav` øverst i `mal_ny.html`. `kompass()` i `kode_mal.js` tegner kompasstripa; stedene på den står i `KS`.
- `settTid(timer)` styrer sol, måne, himmel, tåke, eksponering og lys i vinduene. Solbanen gjelder Borre 20. august, i norsk normaltid. `index.html?kl=21.5#krysset` starter på et gitt klokkeslett.
- Himmelen brukes også som gjenskinn. `HS.mil` i `fx.js` koder den som RGBE for three.js; uten det blir alt svart når himmelen er mørk.
- Knappene er ikoner (SVG i `mal_ny.html`). Teksten i `span` er både hjelpetekst og navn for skjermlesere; på berøringsskjerm står den under ikonet.
- `N=h bash gt.sh` tester toppstripa, `hudbilde.sh` tar bilder av den i flere størrelser.

### Sør for bygda, kirkestien, mausoleet og parkveien (27.12.2026)
- **Husene i sør:** kamera for Widerøe 128834 (24. juni 1959) er løst i `kam59.py`. `n_hall357` og `n_hall355` er ikke med i det bildet og er merket som antatt.
- **Kirkestien:** `KSTI` i `vei.py` og i `nybygg.js` (må være like). Etter flyfotoet fra 18. mai 1964.
- **Eydes mausoleum:** `nybygg.js`. Døra vender mot nord, der stien kommer (lokalkunnskap og 1964-fotoet).
- **Parkveien:** `parkvei` i `vei.py`, mellom BORRE-048 og BORRE-049 og opp til kirken. To av parkgangene ender i den.
- **Flaggstenger:** ikke tegnet ved kirkeporten eller bautaen. Porten har ingen i 1950, og bautaen har ingen i 1959.
- `husbilde.py navn` klipper et hus ut av fargefotoene fra 1960, til kontroll av fasader.
