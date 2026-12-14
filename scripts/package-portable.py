"""Export the static web build as a self-contained portable desktop ZIP."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
args = parser.parse_args()
dist = root / "dist"
if not (dist / "index.html").is_file():
    parser.error("Run npm run build before packaging.")
args.output.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(args.output, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for path in sorted((root / "desktop" / "portable").iterdir()):
        if path.is_file():
            archive.write(path, "AnatomyLab_Offline/" + path.name)
    for path in sorted(dist.rglob("*")):
        if path.is_file():
            archive.write(path, "AnatomyLab_Offline/web/" + path.relative_to(dist).as_posix())
with ZipFile(args.output) as archive:
    if archive.testzip():
        raise SystemExit("ZIP integrity check failed")
print(f"Created {args.output} ({args.output.stat().st_size:,} bytes)")
