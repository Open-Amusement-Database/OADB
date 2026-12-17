# US historical park inventory

The original review published all 136 historical parks as defunct. The [16 December scope review](../../research/excluded-venues/2026-12-16/README.md) subsequently archived Seven Peaks Waterpark Duneland and the 2009 Dreamland midway. Counts below describe the original review. No park is blocked. The table follows Park Desk run `20261203-9750522809` in order and excludes the six separate waterpark deferrals. The original ledgers, receipts and checkpoint remain unchanged. Links into `park-runs` refer to the local research workspace.

The 4,682 public attraction installations count a relocated ride at each park where it appeared. Select a park ID to read its evidence review. Each of the nine estimate links opens a research note on the exact site. The [Commons inventory](commons.md) identifies 81 new originals, their subjects and credits.

## Publication decisions and follow-up

- The first twelve reviews incorporate earlier historical work reconciled with the current records. The table records the publication decisions after that review.
- Commit `d28e6a448` introduced the optional park field `geo.approximate`, map labels, Studio support and [research guidance](../../../.agents/skills/oadb-research/references/park-research.md). Delta Village’s publication in `5a2d3cc03` supersedes the initial draft decision in `c643a2ab4`.
- [Enchanted Forest in Rhode Island](q5375363.md) is public. The [Edaville Kiddie Coaster](../../research-notes/q5335725.md) remains in draft because the transfer is documented but public operation after the move is unconfirmed. Related parks outside the queue may still need full reviews. See the [US ride leads](../../reports/unmatched-rides/united-states.md) for unresolved identifications and moves.
- Commit `922b2a97e` merged `allan-herschell-roadway` into [allan-herschell-roadway-ride](../../../src/content/rideModels/allan-herschell-roadway-ride.json). The manufacturer’s 1957 and 1960 advertisements and Lagoon history identify the same tracked car model. The Porter ride now references the established ID.
- Final review confirmed [Hydro Adventures’ accounts](q38250764.md) in `6902bb882`, matched the [Pavilion carousel](q3331644.md) to the three-row menagerie model in `b5407ebc0` and clarified the documentation date for the [Rocky Point Express](q7355970.md) in `1d8706630`. Commit `a1a9519a8` closed social account searches for Golden City and Starlight Park, both of which closed before social media.

## Checks

Each park passed diff review and `pnpm check`. The final check validated 47,944 entries in 15 collections. All 34 focused tests passed. Rendering the 136 park maps confirmed that the nine estimates display the approximate location label and omit directions. All 81 new image files have distinct contents and at least one linked subject.

## Park records

| # | Original ID | Park | State | Decision | Attractions | Local commit |
| ---: | --- | --- | --- | --- | ---: | --- |
| 1 | [q17019338](q17019338.md) | Luna Park | Illinois | Defunct | 13 | d71715a39 |
| 2 | [q7083647](q7083647.md) | Old Chicago | Illinois | Defunct | 32 | f109116ee |
| 3 | [q2389341](q2389341.md) | Riverview Park | Illinois | Defunct | 137 | 30db63e36 |
| 4 | [q7994550](q7994550.md) | White City | Illinois | Defunct | 91 | 078b19064 |
| 5 | [q126082769](q126082769.md) | Enchanted Forest | Indiana | Defunct | 40 | 7200d1824 |
| 6 | [q5375360](q5375360.md) | Seven Peaks Waterpark Duneland | Indiana | Defunct | 15 | 8b26c4c33 |
| 7 | [q5508689](q5508689.md) | Fun Spot Amusement Park & Zoo | Indiana | Defunct | 41 | 6ff568c3f |
| 8 | [q7084273](q7084273.md) | Old Indiana Family Fun ’n’ Water Park | Indiana | Defunct | 53 | e1a0a19c9 |
| 9 | [q7203448](q7203448.md) | Playland Park | Indiana | Defunct | 34 | 1d4b5850a |
| 10 | [q7338420](q7338420.md) | Riverside Amusement Park | Indiana | Defunct | 45 | 328a1c22a |
| 11 | [q7367805](q7367805.md) | Rose Island | Indiana | Defunct | 15 | a0d7a4d8c |
| 12 | [q7427647](q7427647.md) | Sauzer's Kiddieland | Indiana | Defunct | 29 | bc65a9040 |
| 13 | [q7994551](q7994551.md) | Broad Ripple Park | Indiana | Defunct | 43 | 711c4ac15 |
| 14 | [q8031891](q8031891.md) | Wonderland Amusement Park | Indiana | Defunct | 27 | 331b3018c |
| 15 | [q5287878](q5287878.md) | Playland Park | Iowa | Defunct | 20 | 8915cd177 |
| 16 | [q7338763](q7338763.md) | Riverview Park | Iowa | Defunct | 45 | a08b8b210 |
| 17 | [q6297742](q6297742.md) | Joyland Amusement Park | Kansas | Defunct | 34 | f5a1d2e55 |
| 18 | [q3568134](q3568134.md) | Wild West World | Kansas | Defunct | 24 | 51529b082 |
| 19 | [q5465107](q5465107.md) | River Glen Park | Kentucky | Defunct | 31 | dbebca464 |
| 20 | [q6348155](q6348155.md) | Kaintuck Territory | Kentucky | Defunct | 8 | ab7d3ccfe |
| 21 | [q7818730](q7818730.md) | Tombstone Junction | Kentucky | Defunct | 7 | 9a3c86a39 |
| 22 | [q5254776](q5254776.md) | Delta Village | Louisiana | Defunct · [estimate](../../research-notes/q5254776.md) | 13 | 5a2d3cc03 |
| 23 | [q6550495](q6550495.md) | Lincoln Beach | Louisiana | Defunct | 22 | 1207a3534 |
| 24 | [q7228085](q7228085.md) | Pontchartrain Beach | Louisiana | Defunct | 52 | 66363aaeb |
| 25 | [q648192](q648192.md) | Six Flags New Orleans | Louisiana | Defunct | 39 | 44a39f9c0 |
| 26 | [q3567767](q3567767.md) | White City | Louisiana | Defunct | 12 | 5faaa3cf1 |
| 27 | [q56676259](q56676259.md) | Merrymeeting Park | Maine | Defunct | 8 | 54112df93 |
| 28 | [q134395574](q134395574.md) | Riverton Park | Maine | Defunct | 24 | ddd77f0e9 |
| 29 | [q5375361](q5375361.md) | Enchanted Forest | Maryland | Defunct | 27 | ed42eff12 |
| 30 | [q6773605](q6773605.md) | Marshall Hall | Maryland | Defunct | 20 | 73884dce8 |
| 31 | [q7338762](q7338762.md) | Riverview Park | Maryland | Defunct | 10 | ae429ce56 |
| 32 | [q1749186](q1749186.md) | Six Flags America | Maryland | Defunct | 105 | d6aeb65ab |
| 33 | [q48767387](q48767387.md) | Six Flags Power Plant | Maryland | Defunct | 6 | ccedf5e2c |
| 34 | [q6550914](q6550914.md) | Lincoln Park | Massachusetts | Defunct | 32 | 9077eef79 |
| 35 | [q6925145](q6925145.md) | Mountain Park | Massachusetts | Defunct | 61 | bc95d8983 |
| 36 | [q12064464](q12064464.md) | Norumbega Park | Massachusetts | Defunct | 24 | 3bf08dcd9 |
| 37 | [q7134599](q7134599.md) | Paragon Park | Massachusetts | Defunct | 58 | f25f8bfb1 |
| 38 | [q7204279](q7204279.md) | Pleasure Island | Massachusetts | Defunct | 38 | 231f4adec |
| 39 | [q7990579](q7990579.md) | Whalom Park | Massachusetts | Defunct | 39 | e75128fb7 |
| 40 | [q3567768](q3567768.md) | White City | Massachusetts | Defunct | 40 | 2870a3c5d |
| 41 | [q8031894](q8031894.md) | Wonderland Amusement Park | Massachusetts | Defunct | 50 | 030bc1cd0 |
| 42 | [q3485584](q3485584.md) | AutoWorld | Michigan | Defunct | 18 | fa274ef69 |
| 43 | [q5357452](q5357452.md) | Electric Park | Michigan | Defunct · [estimate](../../research-notes/q5357452.md) | 14 | 83c15bf3d |
| 44 | [q5459545](q5459545.md) | Flint Park | Michigan | Defunct | 27 | 5155a54d9 |
| 45 | [q7289927](q7289927.md) | Ramona Park | Michigan | Defunct | 49 | fb6901940 |
| 46 | [q7515843](q7515843.md) | Silver Beach Amusement Park | Michigan | Defunct | 36 | d022881bf |
| 47 | [q7687236](q7687236.md) | Tashmoo Park | Michigan | Defunct | 13 | a3f70c00f |
| 48 | [q20645686](q20645686.md) | Wenona Beach Amusement Park | Michigan | Defunct | 30 | 4e3ebb9fb |
| 49 | [q4905881](q4905881.md) | Big Island Park | Minnesota | Defunct | 19 | 6a5417f91 |
| 50 | [q5419465](q5419465.md) | Excelsior Amusement Park | Minnesota | Defunct | 25 | 3692bbe4c |
| 51 | [q8001558](q8001558.md) | Wildwood Amusement Park | Minnesota | Defunct · [estimate](../../research-notes/q8001558.md) | 30 | 85120b37f |
| 52 | [q8031893](q8031893.md) | Wonderland Amusement Park | Minnesota | Defunct | 16 | 10ad8ef55 |
| 53 | [q2943892](q2943892.md) | Celebration City | Missouri | Defunct | 31 | c00d0e673 |
| 54 | [q105888062](q105888062.md) | Delmar Garden | Missouri | Defunct | 14 | 3c0fee642 |
| 55 | [q5357453](q5357453.md) | Electric Park | Missouri | Defunct | 57 | 96ec97711 |
| 56 | [q5431013](q5431013.md) | Fairyland Park | Missouri | Defunct | 39 | b90253171 |
| 57 | [q138028345](q138028345.md) | Forest Park | Missouri | Defunct | 42 | e6c723329 |
| 58 | [q38250764](q38250764.md) | Hydro Adventures | Missouri | Defunct | 19 | 3388e621e |
| 59 | [q48778741](q48778741.md) | Columbia Gardens | Montana | Defunct | 19 | 368663009 |
| 60 | [q6439209](q6439209.md) | Krug Park | Nebraska | Defunct | 35 | 584b1f497 |
| 61 | [q7165445](q7165445.md) | Peony Park | Nebraska | Defunct | 30 | f4f37fb1f |
| 62 | [q2019207](q2019207.md) | MGM Grand Adventures Theme Park | Nevada | Defunct | 28 | 4de2e2d1f |
| 63 | [q60745912](q60745912.md) | Old Vegas | Nevada | Defunct · [estimate](../../research-notes/q60745912.md) | 15 | ad88e8484 |
| 64 | [q4890226](q4890226.md) | New England's Playworld Amusement Park and Zoo | New Hampshire | Defunct | 50 | 0dc4594dc |
| 65 | [q5165566](q5165566.md) | Contoocook River Park | New Hampshire | Defunct | 12 | abe9113fe |
| 66 | [q4895872](q4895872.md) | Bertrand Island Amusement Park | New Jersey | Defunct | 28 | 980b35c4c |
| 67 | [q4950720](q4950720.md) | Bowcraft Amusement Park | New Jersey | Defunct | 31 | 13e6e98e5 |
| 68 | [q5131502](q5131502.md) | Clementon Park & Splash World | New Jersey | Defunct | 76 | c7a310c4c |
| 69 | [q134174264](q134174264.md) | Dreamland Park | New Jersey | Defunct | 18 | 4271113b1 |
| 70 | [q5354092](q5354092.md) | Eldorado Amusement Park | New Jersey | Defunct | 6 | 440d3e323 |
| 71 | [q114067559](q114067559.md) | Fairyland Park | New Jersey | Defunct · [estimate](../../research-notes/q114067559.md) | 12 | 1863eae55 |
| 72 | [q5446952](q5446952.md) | Field Station: Dinosaurs | New Jersey | Defunct | 46 | e2bd5a838 |
| 73 | [q5562315](q5562315.md) | Gillian’s Wonderland Pier | New Jersey | Defunct | 61 | aaa0ded4e |
| 74 | [q5943818](q5943818.md) | Dinosaur Beach | New Jersey | Defunct | 49 | 8e86ef7cf |
| 75 | [q6404405](q6404405.md) | Kid's World | New Jersey | Defunct | 9 | 6cca97611 |
| 76 | [q7126150](q7126150.md) | Palace Amusements | New Jersey | Defunct | 31 | 55cebc205 |
| 77 | [q3361454](q3361454.md) | Palisades Amusement Park | New Jersey | Defunct | 90 | 14b985d8d |
| 78 | [q4703297](q4703297.md) | Midway Beach Park | New York | Defunct · [estimate](../../research-notes/q4703297.md) | 31 | a8d7d2b2a |
| 79 | [q903812](q903812.md) | Astroland | New York | Defunct | 41 | 5d6d688ab |
| 80 | [q4875870](q4875870.md) | Beachland Amusements | New York | Defunct | 5 | c314e1572 |
| 81 | [q5046918](q5046918.md) | Carson City and Indian Village | New York | Defunct | 14 | 27782a28f |
| 82 | [q34815583](q34815583.md) | Celoron Park | New York | Defunct | 40 | 7d2b42b0b |
| 83 | [q3039284](q3039284.md) | Dreamland | New York | Defunct | 68 | ae9d55d55 |
| 84 | [q30716992](q30716992.md) | Dreamland | New York | Defunct | 16 | 2c93d41f4 |
| 85 | [q5500854](q5500854.md) | Freedomland U.S.A. | New York | Defunct | 59 | aae24efef |
| 86 | [q5526490](q5526490.md) | Lake George Action Park | New York | Defunct | 35 | 2194d98dc |
| 87 | [q49494388](q49494388.md) | Golden City Amusement Park | New York | Defunct · [estimate](../../research-notes/q49494388.md) | 33 | 84ac2de3f |
| 88 | [q16968821](q16968821.md) | Happyland Amusement Park | New York | Defunct | 26 | f9008692b |
| 89 | [q39058150](q39058150.md) | Hoffman's Playland | New York | Defunct | 24 | 6b639c4fc |
| 90 | [q6484157](q6484157.md) | Land of Makebelieve | New York | Defunct | 24 | 12df69a6c |
| 91 | [q924944](q924944.md) | Luna Park | New York | Defunct | 176 | a561afa9f |
| 92 | [q6703566](q6703566.md) | Luna Park, Olcott Beach | New York | Defunct · [estimate](../../research-notes/q6703566.md) | 3 | 3e50fa812 |
| 93 | [q7069845](q7069845.md) | Nunley's | New York | Defunct | 11 | 7683ff3ec |
| 94 | [q7354964](q7354964.md) | Rockaways' Playland | New York | Defunct | 49 | d1e68b601 |
| 95 | [q7368226](q7368226.md) | Roseland Park | New York | Defunct | 45 | d9e11f6b1 |
| 96 | [q3476665](q3476665.md) | Sea Lion Park | New York | Defunct | 8 | d12b57f5a |
| 97 | [q7572709](q7572709.md) | Spaceplex | New York | Defunct | 7 | 392920c9e |
| 98 | [q18392862](q18392862.md) | Starin's Glen Island | New York | Defunct | 30 | 9cc837055 |
| 99 | [q7602080](q7602080.md) | Starlight Park | New York | Defunct | 39 | 8d5675e25 |
| 100 | [q741612](q741612.md) | Steeplechase Park | New York | Defunct | 192 | c95a2a5d3 |
| 101 | [q24885392](q24885392.md) | Time Town | New York | Defunct | 15 | 877bd58a7 |
| 102 | [q7927217](q7927217.md) | Victorian Gardens | New York | Defunct | 23 | 93069c57f |
| 103 | [q942719](q942719.md) | Ghost Town in the Sky | North Carolina | Defunct | 37 | b6a25ccaf |
| 104 | [q4883059](q4883059.md) | Bell's Amusement Park | Oklahoma | Defunct | 29 | 7f8ea8e34 |
| 105 | [q5254256](q5254256.md) | Delmar Gardens | Oklahoma | Defunct | 16 | c01dd38eb |
| 106 | [q7581147](q7581147.md) | Springlake Amusement Park | Oklahoma | Defunct | 34 | e98abc492 |
| 107 | [q7979185](q7979185.md) | Wedgewood Village Amusement Park | Oklahoma | Defunct | 29 | e85c58656 |
| 108 | [q6155617](q6155617.md) | Jantzen Beach | Oregon | Defunct | 40 | e4ebd8d39 |
| 109 | [q6685176](q6685176.md) | Lotus Isle | Oregon | Defunct · [estimate](../../research-notes/q6685176.md) | 11 | f5105b6ab |
| 110 | [q7199740](q7199740.md) | Pixieland | Oregon | Defunct | 11 | b79036dc9 |
| 111 | [q7798170](q7798170.md) | Thrill-Ville USA | Oregon | Defunct | 27 | d9fe0233e |
| 112 | [q5184402](q5184402.md) | Crescent Park | Rhode Island | Defunct | 66 | 14b8c33dd |
| 113 | [q5375363](q5375363.md) | Enchanted Forest | Rhode Island | Defunct | 25 | 409f2902d |
| 114 | [q7355970](q7355970.md) | Rocky Point Amusement Park | Rhode Island | Defunct | 81 | ced86dd46 |
| 115 | [q3087377](q3087377.md) | Freestyle Music Park | South Carolina | Defunct | 30 | e8e2f1fcf |
| 116 | [q3331644](q3331644.md) | Myrtle Beach Pavilion | South Carolina | Defunct | 44 | a64b0eef7 |
| 117 | [q6542212](q6542212.md) | Libertyland | Tennessee | Defunct | 33 | d14c26cd8 |
| 118 | [q3354431](q3354431.md) | Opryland USA | Tennessee | Defunct | 52 | 3984b6d02 |
| 119 | [q4931452](q4931452.md) | Boardwalk Fun Park | Texas | Defunct | 8 | 9bd38547d |
| 120 | [q5649040](q5649040.md) | Hanna–Barbera Land | Texas | Defunct | 11 | a36f1fb6e |
| 121 | [q112199189](q112199189.md) | Horseshoe Junction | Texas | Defunct | 11 | 21bb020ad |
| 122 | [q1906703](q1906703.md) | Joyland Amusement Park | Texas | Defunct | 36 | 85b3ba9f2 |
| 123 | [q6703562](q6703562.md) | Venice Park | Texas | Defunct | 17 | 4bd19be81 |
| 124 | [q7166426](q7166426.md) | Peppermint Park | Texas | Defunct | 15 | 778c75cf3 |
| 125 | [q17066245](q17066245.md) | Playland Park | Texas | Defunct | 26 | 93207767a |
| 126 | [q22024896](q22024896.md) | Playland Park | Texas | Defunct | 30 | e0d66d49d |
| 127 | [q432237](q432237.md) | Six Flags AstroWorld | Texas | Defunct | 78 | 2b81faa20 |
| 128 | [q18589096](q18589096.md) | ZDT's Amusement Park | Texas | Defunct | 15 | 247e234c9 |
| 129 | [q6479072](q6479072.md) | Lakeside Amusement Park | Virginia | Defunct | 47 | 91cef1873 |
| 130 | [q3267423](q3267423.md) | Luna Park | Washington | Defunct | 19 | 1971dbca3 |
| 131 | [q7420003](q7420003.md) | Santafair | Washington | Defunct | 61 | a16736e89 |
| 132 | [q16956652](q16956652.md) | White City | Washington | Defunct | 7 | 9c84f82f5 |
| 133 | [q3568128](q3568128.md) | Wild Waves Theme & Water Park | Washington | Defunct | 58 | e4012bbb4 |
| 134 | [q64708611](q64708611.md) | Lake Shawnee Amusement Park | West Virginia | Defunct | 13 | 375a10030 |
| 135 | [q6703560](q6703560.md) | Luna Park | West Virginia | Defunct | 15 | 39b7e388f |
| 136 | [q7354693](q7354693.md) | Rock Springs Park | West Virginia | Defunct | 47 | 52a0ddd75 |
