#!/usr/bin/env python3
"""Recolecta documentos privados RSP-05 por SHA-256, sin modificar originales ni usar red."""
import argparse, hashlib, json, shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("origen",type=Path,help="Carpeta del respaldo o copia local")
p.add_argument("destino",type=Path,help="Carpeta privada nueva")
p.add_argument("--manifest",type=Path,default=Path(__file__).with_name("manifest.json"))
a=p.parse_args()
if not a.origen.is_dir(): p.error("La carpeta origen no existe")
if a.destino.exists(): p.error("El destino debe ser nuevo; no se sobrescriben archivos")
records=json.loads(a.manifest.read_text(encoding="utf-8"))["expected"]
by_size={}
for r in records: by_size.setdefault(r["bytes"],{})[r["sha256"]]=r
a.destino.mkdir(parents=True)
seen=set()
for f in a.origen.rglob("*.md"):
    if not f.is_file() or f.is_symlink(): continue
    if a.destino.resolve() in f.resolve().parents: continue
    possible=by_size.get(f.stat().st_size)
    if not possible: continue
    h=hashlib.sha256(f.read_bytes()).hexdigest()
    r=possible.get(h)
    if not r or r["identity"] in seen: continue
    target=a.destino/r["filename"]
    shutil.copyfile(f,target)
    if hashlib.sha256(target.read_bytes()).hexdigest()!=h: raise RuntimeError("Copia no conforme: "+str(target))
    seen.add(r["identity"]);print("OK",r["name"],r["version"])
missing=[r["name"] for r in records if r["identity"] not in seen]
print(f"{len(seen)}/{len(records)} documentos reunidos.")
if missing: print("Pendientes:",", ".join(missing))
raise SystemExit(bool(missing))
