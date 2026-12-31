from pathlib import Path
import json, random
p=Path(__file__).parent
def read(n): return json.loads((p/n).read_text(encoding='utf-8'))
d=read('districts.json')['districts']; o=read('outfits.json')['outfits']; e=read('equipment.json'); t=read('traversal.json'); m=read('match_rules.json')
assert len(d)==12 and len({x['id'] for x in d})==12
assert len(o)==24 and len({x['id'] for x in o})==24
for x in d:
    matches=[y for y in o if y['district_id']==x['id']]
    assert {y['body_preset'] for y in matches}=={'male','female'}
    assert set(x['outfit_ids'])=={y['id'] for y in matches}
    assert x['swim_default'] in t['water']['profiles']
assert all(not x['initial_equipment'] and not x['initial_inventory'] for x in o)
assert not e['inventory_rules']['starting_items']
assert len({i['id'] for i in e['items']})==len(e['items'])
for i in e['items']:
    assert set(i['stow_slots'])<=set(e['slots'])
    assert i['hand_slot'] is None or i['hand_slot'] in e['slots']
    assert set(i.get('allowed_contents',[]))<={x['id'] for x in e['items']}
for x in e['slots'].values(): assert 'parent_slot' not in x or x['parent_slot'] in e['slots']
for edition in m['editions'].values():
    assert edition['total']==edition['district_count']*(edition['male_per_district']+edition['female_per_district'])
    for gender in ('male','female'):
        for seed in range(1000):
            district=random.Random(seed).choice(d)['id']
            roster=[(x['id'],g,j) for x in d for g in ('male','female') for j in range(edition[g+'_per_district'])]
            player=(district,gender,0)
            assert player in roster and len(set(roster))==edition['total']
assert t['caves']['teleport'] is False and t['caves']['interaction_button'] is False
print('OK: 12 districts, 24 outfits, equipment references, traversal flags, and 4,000 reference roster cases.')
print('Static/reference validation only; no engine gameplay, meshes or rendering tested.')
