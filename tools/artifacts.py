"""Verify deployed artifacts without rewriting them, or package extension sources."""
import argparse
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

from build import ROOT, compile_templates

archive = ROOT / "start-chey-bey-extension.zip"
files = {name: (ROOT / "extension" / name).read_bytes()
         for name in ("manifest.json", "background.js", "site.js")}


def verify():
    if compile_templates() != (ROOT / "js/gen/templates.js").read_text():
        raise SystemExit("Templates are out of date. Run make build.")
    expected = [p.relative_to(ROOT).as_posix() for p in (ROOT / "js").rglob("*.js") if p.name != "start.js"]
    listed = re.findall(r'"((?:js|static)/[^"]+)"', (ROOT / "js/start.js").read_text())
    if sorted(listed) != sorted(expected + ["static/app.css"]):
        raise SystemExit("Update the module list in js/start.js.")
    with ZipFile(archive) as z:
        if sorted(z.namelist()) != sorted(files) or any(z.read(k) != v for k, v in files.items()):
            raise SystemExit("Extension archive is out of date. Run make package.")
    print("Templates, startup modules and extension archive match their sources.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", action="store_true")
    if parser.parse_args().package:
        with ZipFile(archive, "w") as z:
            for name, data in files.items():
                z.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    else:
        verify()
