from pathlib import Path
import json, subprocess, sys
p=Path(__file__).parent
def read(n): return json.loads((p/n).read_text(encoding="utf-8"))
subprocess.run([sys.executable,str(p/"validar_presets.py")],check=True)
e=read("equipment.json"); ids={x["id"] for x in e["items"]}; w=read("weapons.json")["weapons"]; a=read("arenas.json"); events={x["id"] for x in read("events.json")["events"]}; manifest=read("asset_manifest.json")["assets"]
assert len(ids)==len(e["items"])
assert len(w)==len({x["item_id"] for x in w})
for x in w:
 assert x["item_id"] in ids and (x["ammo_item"] is None or x["ammo_item"] in ids)
 assert all(0<=v<=100 for v in x["game_stats"].values())
assert len(a["arenas"])==len({x["id"] for x in a["arenas"]})
for x in a["arenas"]:
 assert set(x["event_ids"])<=events and set(x["featured_loot"])<=ids
 assert x["participant_count"] in (24,48)
 assert x["origin"]!="original" or x["edition"] is None
 assert x["participant_count"]== (48 if x["edition"]==50 else 24)
assert set(a["clock_075"]["known_sector_by_start_hour"].values())<=events
assert {x["item_id"] for x in manifest}==ids
assert all(x["status"]=="missing_model" and x["model_uri"] is None for x in manifest)
print(f"OK V2: {len(ids)} itens, {len(w)} perfis de armas/equipamentos, {len(a['arenas'])} arenas, {len(events)} eventos. Validação estática; nenhum teste de motor gráfico.")
