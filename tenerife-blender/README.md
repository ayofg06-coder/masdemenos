# Tenerife en Blender

Genera `tenerife.blend` a partir de datos abiertos. Ejecutar desde esta carpeta, con Python 3.13:

```sh
pip install bpy pyarrow fsspec aiohttp requests shapely pyproj rasterio scipy pillow
mkdir -p data out
python3 src/overture.py theme=divisions/type=division_area/ theme=buildings/type=building/ theme=buildings/type=building_part/ theme=transportation/type=segment/ theme=base/type=land/
python3 src/ground.py      # relieve y satélite a 20 m
python3 src/s2_10.py       # color del suelo a 10 m
python3 src/prep.py        # datos -> geometría
python3 src/build.py       # tenerife.blend
python3 src/shot.py 2400 1500 64 Isla Auditorio   # renders en out/
```

`src/auditorio.py` modela el Auditorio midiendo sobre los planos (alzado, sección y planta); `src/auditorio_blend.py` lo guarda solo, en metros, y `src/aud_check.py` lo superpone a los planos.

Escena: 1 unidad = 100 m, alturas x1,3. Una colección por municipio.
En `src/landmarks.py` están los 31 edificios emblemáticos; los marcados "· volumen" solo tienen la planta real, falta modelarlos.
Alturas: el 54 % de los edificios trae altura o plantas; el resto se estima con sus vecinos.

Atribución obligatoria: © OpenStreetMap contributors (ODbL), Overture Maps Foundation, Instituto Geográfico Nacional de España, Google Open Buildings, Microsoft; contiene datos modificados de Copernicus Sentinel 2026; Copernicus DEM GLO-30 © DLR/Airbus, ESA.

## Vuelo de dron

`dron/` genera el vídeo de 20 s (600 fotogramas, 30 fps, 1920x1080) sobre `tenerife.blend`. Desde esa carpeta, con `pip install scipy pillow OpenEXR` y ffmpeg:

```sh
python3 heights.py                                    # relieve en z.npy
python3 path.py                                       # ruta, mirada, alabeo y tiempos (tabla K y FR)
python3 render.py 'range(1,601)' 1920 final 10 4      # fotogramas EXR; se puede cortar, borrar los .exr vacíos y relanzar
python3 audio.py                                      # viento, hélices y mar a partir del vuelo
python3 encode.py final 1920 vuelo.mp4 16             # bruma, color, brillo y montaje
```
