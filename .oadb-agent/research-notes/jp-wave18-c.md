# Japan research backlog — wave18-c

Scope: Kōriyama Culture Park (`q11643134`), Lake Woods Himeharu no Sato (`q17214706`), Maboroshi Hakurankai (`q60988574`). Checked 2026-11-28.

## Dependency requests (coordinator)

| Entity | Gap | Evidence | Next step |
|--------|-----|----------|-----------|
| `q11643134` operator | Municipal operator `(公財)郡山市観光交流振興公社` not linked | [Official site footer](https://www.koriyamaculturepark.com/) | Create organization + `operation` when org wave runs |
| `q11643134` owner | City of Koriyama (`郡山市`) as business entity | [Japanese Wikipedia](https://ja.wikipedia.org/wiki/%E9%83%A1%E5%B1%B1%E3%82%AB%E3%83%AB%E3%83%81%E3%83%A3%E3%83%BC%E3%83%91%E3%83%BC%E3%82%AF) | Government org record if modeled |
| `q60988574` operator | Producer Yoshitsugu Uno / Data House | [Japanese Wikipedia](https://ja.wikipedia.org/wiki/%E3%81%BE%E3%81%BC%E3%82%8D%E3%81%97%E5%8D%9A%E8%A6%A7%E4%BC%9A) | Organization records out of worker scope |
| `q17214706` successor | `Ruff-Laugh Chiba` dog resort opened July 2026 on same address | [Cosmo Initial release](https://www.cigr.co.jp/newsrelease/2026/07/ruff-laugh_grandopen/) | Separate park entity if OADB adds post-2026 sites |

## Nonblocking limitations

- **Koriyama** — Jet coaster manufacturer and ride models not classified (no RCDB/Coasterpedia application). Some Dreamland rides temporarily stopped for repainting per official site 2026-11-28; status left `operating`.
- **Lake Woods** — Wikidata P856 still points to dead Xserver placeholder; not stored as `website`. No mechanical ride inventory in sources.
- **Maboroshi** — No eligible Wikimedia Commons park photo found via importer (`Maboroshi_Hakurankai_entrance_1.JPG` not on Commons API). Exhibition-only estate; ride inventory `notApplicable`.
