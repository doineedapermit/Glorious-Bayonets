# Plates

These scripts turn scans of old uniform plates and battle paintings into the files in `pictures/`. They crop, clean and tone. They never draw anything. Where each picture comes from is in `pictures/CREDITS.md`.

    pip install opencv-python-headless numpy pillow
    python3 tools/plates/make.py frLine otJan      # portraits, 600x750; no name = all
    python3 tools/plates/scenes.py scene-gb        # title scenes, 1600x900

The scans are not in the repository. Download them to `tools/plates/scans/` (or set `PLATES_SCANS`), then look at the results in `tools/plates/out/` (or `PLATES_OUT`) and copy the good ones to `pictures/`.

Scan names in the settings:

- `n<ID>F.jpg` is New York Public Library image `<ID>`, full size.
- `nVISTF.jpg`, `nPORTF.jpg` and `nECK40F.jpg` are the Internet Archive scans for frPol, gbPort and gbBrun.
- `sc/wat.jpg`, `sc/kozak.jpg` and `sc/giaour.jpg` are the paintings for the British, Russian and Ottoman titles, 3600, 3600 and 3000 pixels wide.

`scene-fr` was cropped by hand earlier and has no settings here.

## Settings in `plates.json`

`cx`, `top` and `w` are the centre, top edge and width of the crop, as fractions of the scan. The height follows from the 4:5 shape. The narrow shop card shows only the middle half of the width, so keep the face near the centre.

Optional: `dab` tints a spot where the colour has rubbed off, `fix` paints over small marks, `bg` joins stained blank paper to the clean tone, `fill` covers paper outside the cut edge of a print, `lift` lightens a face lost in printed shadow, `face` thins over-inked red skin, `bl` sets how deep the blacks go, `pre` softens print dots, and `sat`, `con`, `gam` and `sharp` adjust the look.
