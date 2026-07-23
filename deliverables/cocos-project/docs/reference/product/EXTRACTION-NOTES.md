# Reproducible static extraction notes

All commands run from the game Git root. They read the immutable package and write nothing. The declared build is compiled evidence, so the resulting provenance remains `inferred (compiled-build static)`, not `exact-source`.

## Canonical tree hash — `reference-tree-v1`

For each selected root:

1. recurse through regular files only;
2. normalize each root-relative path to `/`;
3. compute lowercase SHA-256 of the file bytes and byte length;
4. sort rows by path using JavaScript ordinal string comparison;
5. serialize `[[path, sha256, bytes], ...]` with `JSON.stringify`, no whitespace;
6. SHA-256 the UTF-8 serialized bytes.

Reproduction command:

```powershell
node -e "const fs=require('fs'),p=require('path'),c=require('crypto');function walk(root,dir=root,out=[]){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=p.join(dir,e.name);if(e.isDirectory())walk(root,f,out);else if(e.isFile()){const b=fs.readFileSync(f);out.push([p.relative(root,f).split(p.sep).join('/'),c.createHash('sha256').update(b).digest('hex'),b.length]);}}return out;}function tree(root){const rows=walk(root).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);return {files:rows.length,sha256:c.createHash('sha256').update(JSON.stringify(rows),'utf8').digest('hex')};}console.log(JSON.stringify({package:tree('inputs/game-reference'),build:tree('inputs/game-reference/web/game.choingay.vn/screw-puzzle'),art:tree('inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets')},null,2))"
```

Expected identities:

| Root | Files | `reference-tree-v1` SHA-256 |
| --- | ---: | --- |
| package | 102 | `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90` |
| declared playable build | 83 | `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3` |
| declared art root | 76 | `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7` |

The census records the same package identity and every individual file digest. A mismatch invalidates derived evidence; do not repair the raw package.

## Compiled behavior anchors

Main bundle:

`inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/index.5c69d.js@3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907`

Stable symbol anchors used by the audit:

- `C_Game.onLoad`: `localStorage.getItem("C_Screw")` then `parseInt(value) || 0`;
- `C_CustomsView.initView/onTouchPre/onTouchNext`: initialization is unbounded; arrows mutate only while `>0` and `<50`;
- `C_Game.onPassCustoms`: `curIndex = ++passedIndex` then scalar `localStorage.setItem`;
- `C_FailedView.onTouchEnd -> C_Game.backCustoms`: normal-mode failure returns to selector initialized with `C_Game.curIndex`;
- `C_SpBox.addScrew -> C_Box.checkIsFull(true)`: fullness is tested after commit and is false while any reservation exists;
- `C_Customs.initCustoms`: color triples use `Object.values(C_ScrewColorEnum)`;
- `C_Screw` property decoration: `cc.Enum(C_ScrewColorEnum)` normalizes the Cocos 2 enum before run initialization, leaving reverse numeric keys non-enumerable.

To print local audit snippets without copying the bundle:

```powershell
node -e "const fs=require('fs');const s=fs.readFileSync('inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/index.5c69d.js','utf8');for(const q of ['parseInt(i)||0','prototype.backCustoms','localStorage.setItem','checkIsFull=function','Object.values(c.C_ScrewColorEnum)','cc.Enum(c.C_ScrewColorEnum)']){const i=s.indexOf(q);console.log(q,i,i<0?'MISSING':s.slice(Math.max(0,i-120),i+q.length+180));}"
```

All six anchors must be found at non-negative offsets.

## Eight authored layout counts

Serialized pack:

`inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/import/0f/0fbac74ab.25e1b.json@02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`

The pack's decoded asset section is array index 5. The command below locates `Customs1`…`Customs8`, counts serialized layer and plate node names, and derives holes from the authored 3H/4H/5H plate capacities:

```powershell
node -e "const fs=require('fs');const f='inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/import/0f/0fbac74ab.25e1b.json';const d=JSON.parse(fs.readFileSync(f,'utf8'));const strings=x=>typeof x==='string'?[x]:Array.isArray(x)?x.flatMap(strings):[];const out=[];d[5].forEach((asset,i)=>{const s=strings(asset),name=s.find(x=>/^Customs[1-8]$/.test(x));if(!name)return;const p=s.filter(x=>/^Plate_[345]H_/.test(x)),n=k=>p.filter(x=>x.startsWith('Plate_'+k+'H_')).length;out.push({level:+name.slice(7),assetIndex:i,layers:s.filter(x=>/^layer\d*$/.test(x)).length,plates:p.length,plate3:n(3),plate4:n(4),plate5:n(5),holes:n(3)*3+n(4)*4+n(5)*5});});console.log(JSON.stringify(out.sort((a,b)=>a.level-b.level)))"
```

Expected output:

| Level | Pack asset index | Layers | Plates | 3H | 4H | 5H | Holes |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 20 | 1 | 4 | 2 | 1 | 1 | 15 |
| 2 | 28 | 3 | 6 | 1 | 4 | 1 | 24 |
| 3 | 80 | 8 | 15 | 7 | 4 | 4 | 57 |
| 4 | 68 | 4 | 13 | 7 | 3 | 3 | 48 |
| 5 | 11 | 4 | 11 | 7 | 2 | 2 | 39 |
| 6 | 64 | 4 | 13 | 7 | 3 | 3 | 48 |
| 7 | 26 | 6 | 18 | 7 | 7 | 4 | 69 |
| 8 | 44 | 8 | 24 | 10 | 7 | 7 | 93 |

For every row, `holes = 3 × 3H + 4 × 4H + 5 × 5H` and `holes % 3 = 0`.

