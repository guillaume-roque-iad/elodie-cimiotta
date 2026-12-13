"""Optimise the Wikimedia photographs already credited on the public pages."""
from pathlib import Path
from urllib.request import Request, urlopen
from io import BytesIO
from PIL import Image, ImageOps
from time import sleep

images = {
  "baie-roses": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Badia_de_Roses.jpg/960px-Badia_de_Roses.jpg",
  "argeliers": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Argeliers%2C_H%C3%B4tel_de_ville.jpg/960px-Argeliers%2C_H%C3%B4tel_de_ville.jpg",
  "beziers": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/B%C3%A9ziers_-_Vue_du_Pont_vieux_et_de_la_cath%C3%A9drale_depuis_l%27Orb.jpg/960px-B%C3%A9ziers_-_Vue_du_Pont_vieux_et_de_la_cath%C3%A9drale_depuis_l%27Orb.jpg",
  "capestang": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Capestang_pont_sur_Canal_du_Midi_DSC_0096w.jpg/960px-Capestang_pont_sur_Canal_du_Midi_DSC_0096w.jpg",
  "cadaques": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Cadaqu%C3%A9s_BW_2019-10-08_11-08-02.jpg/960px-Cadaqu%C3%A9s_BW_2019-10-08_11-08-02.jpg",
  "cruzy": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Eglise_de_Cruzy.jpg",
  "olargues": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Olargues%2C_H%C3%A9rault_01.jpg/960px-Olargues%2C_H%C3%A9rault_01.jpg",
  "puisserguier": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Puisserguier_chateau_1.JPG/960px-Puisserguier_chateau_1.JPG",
  "quarante": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Quarante_-_Eglise_Sainte-Marie_-_21.jpg/960px-Quarante_-_Eglise_Sainte-Marie_-_21.jpg",
  "roses": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Roses%2C_vista_parcial.jpg/960px-Roses%2C_vista_parcial.jpg",
  "saint-chinian": "https://upload.wikimedia.org/wikipedia/commons/3/34/Saint-Chinian.jpg",
  "saint-pons": "https://upload.wikimedia.org/wikipedia/commons/c/ca/Saint-Pons-de-Thomieres_interior_1.jpg"
}
out = Path("assets/lieux")
out.mkdir(parents=True, exist_ok=True)
for name, url in images.items():
    if (out/(name+".webp")).exists():
        continue
    for src in dict.fromkeys([url, url.replace('thumb.wikimedia.org','upload.wikimedia.org'), url.split("/960px-")[0].replace('thumb.wikimedia.org','upload.wikimedia.org').replace('commons/thumb/','commons/')]):
        try:
            sleep(1.7)
            req = Request(src,headers={'User-Agent':'ElodieCimiotta-StaticImages/1.0 (+https://elodie-cimiotta-iad.com/)'})
            with urlopen(req, timeout=18) as res:
                im = ImageOps.exif_transpose(Image.open(BytesIO(res.read(24576000)))).convert("RGB")
            im.thumbnail((960, 960), Image.Resampling.LANCZOS)
            im.save(out/(name+".webp"), quality=82, method=6)
            print(name, im.size, flush=True)
            if im.width > 600:
                im.thumbnail((480, 850), Image.Resampling.LANCZOS)
                im.save(out/(name+"-480.webp"), quality=80, method=6)
            break
        except Exception as exc:
            print(name, str(exc), flush=True)
