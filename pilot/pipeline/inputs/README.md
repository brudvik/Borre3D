# Pipeline inputs

Files the pipeline needs but cannot make itself. They are committed. The large source photos are read from
`research/`, which is not committed; see `research/README.md`.

| File | What it is | Source and licence |
|---|---|---|
| `camera-2594.npy`, `camera-2595.npy` | Calibrated cameras of the two 1960 colour photos. Made by `calibration/camera_1960.py`. | Own work |
| `camera-2608.npy` | Calibrated camera of the 1960 colour photo of the vicarage, from the roofs of the vicarage and Borre station as they stand in the 1964 aerial photo. | Own work |
| `camera-2594-initial.npy` | First estimate of the first camera, from the same tool. Kept for reference. | Own work |
| `photo-houses.json` | Houses measured in those photos. Made by `calibration/fit_houses.py`. | Own work |
| `vegetation-1960.json` | Trees and bushes seen in the photos. Made by `calibration/vegetation_1960.py`; see the note below. | Own work |
| `vegetation-seed.json` | Hand-placed trees and objects that tool starts from. | Own work |
| `train-boxes.json` | Position and size of the train, measured in the 3D model. | Own work |
| `church-boxes.json` | Position and size of the parts of Borre church. | Own work, measured in Kartverket's surface model |
| `ortho-1964.png` | Grey mosaic of the aerial photo from 18 May 1964, 5 pixels per metre. Put together from screenshots, partly temporary ones, so it cannot be made again by a script. | ©norgeibilder.no, must be credited |
| `terrain-1m.npy` | Heights every metre within 900 m, in local coordinates. | ©Kartverket, CC BY 4.0 |
| `terrain-10m.tif` | Heights every 10 m for the wide landscape. | ©Kartverket, CC BY 4.0 |
| `terrain-10m-south.tif` | Heights every 10 m south of Borre, past Åsgårdstrand (UTM32 578000–587000 E, 6576500–6582000 N), from Kartverket's WCS. | ©Kartverket, CC BY 4.0 |
| `addresses.json` | Today's addresses: address, x, y, property number, extra name. | ©Kartverket (address register), CC BY 4.0 |
| `lakes-osm.json` | Outlines of Borrevannet and Adalstjern. | ©OpenStreetMap contributors, ODbL |
| `terrain-20m-east.tif`, `surface-20m-east.tif` | Heights of the ground, and of houses and trees, every 20 m on Jeløya and around Moss, from Kartverket's WCS. | ©Kartverket, CC BY 4.0 |
| `houses-moss-osm.json` | Kind and outline of the buildings in Moss and on Jeløya today, without garages and sheds. | ©OpenStreetMap contributors, ODbL |
| `church-glass.jpg` | The church windows, prepared by hand from photos in a paper by Kristine Aas Frøysa. | Used with permission, with credit. The heirs of the artist, Sverre Pettersen, allow use in local history, with credit to him. |

A new run of `calibration/vegetation_1960.py` gives 1674 plants and not the 1678 in the file, because roads
and houses were corrected after the file was made.
