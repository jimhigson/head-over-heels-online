# Changelog

## [28.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v27.0.0...v28.0.0) (2026-12-17)


### Features

* better handling of touch devices with gamepads connected ([#1222](https://github.com/jimhigson/head-over-heels-online/issues/1222)) ([a80c71f](https://github.com/jimhigson/head-over-heels-online/commit/a80c71fd03c9c2b2535fc1d1c2193d9852532f82))
* editor checks for oversized rooms that are not split into subrooms ([#1131](https://github.com/jimhigson/head-over-heels-online/issues/1131)) ([3b0ed38](https://github.com/jimhigson/head-over-heels-online/commit/3b0ed38658d373804d5e5d6d9709b01f71753722))
* heels can put items down mid-air ([#1110](https://github.com/jimhigson/head-over-heels-online/issues/1110)) ([811a0d7](https://github.com/jimhigson/head-over-heels-online/commit/811a0d78fa2c0447eab802d4be54452f456258f5))
* items collected are counted towards final score ([#1182](https://github.com/jimhigson/head-over-heels-online/issues/1182)) ([ae956c5](https://github.com/jimhigson/head-over-heels-online/commit/ae956c56b3e548ddcec9b2821a2917d70c8cde5a))
* jumping off a lift pushes it down, and lifts slow under load ([#1147](https://github.com/jimhigson/head-over-heels-online/issues/1147)) ([0285152](https://github.com/jimhigson/head-over-heels-online/commit/0285152a57a7d878373e2950127f98cf09a7b155))
* lifts can start going down ([#1198](https://github.com/jimhigson/head-over-heels-online/issues/1198)) ([8ea580c](https://github.com/jimhigson/head-over-heels-online/commit/8ea580c97760428eaf581c857c1642ef208df74c))
* minor font improvements ([#1104](https://github.com/jimhigson/head-over-heels-online/issues/1104)) ([c17b62a](https://github.com/jimhigson/head-over-heels-online/commit/c17b62a1f5390c486f7a92ef09e7a60bff8741f2))
* much smarter upscale shaders, with curve detection, un-anti-aliasing, and many other improvements ([#1167](https://github.com/jimhigson/head-over-heels-online/issues/1167)) ([4cc9643](https://github.com/jimhigson/head-over-heels-online/commit/4cc96432ea777eaddf87dabf564cc47cb0ebf87f))
* probabilistic emitters and multi-item item tool ([#1205](https://github.com/jimhigson/head-over-heels-online/issues/1205)) ([58bea2b](https://github.com/jimhigson/head-over-heels-online/commit/58bea2b7ee780d95d23a4df0b16efffb2ee2294f))
* sound when trying and failing to use an item ([#1102](https://github.com/jimhigson/head-over-heels-online/issues/1102)) ([48ab4ac](https://github.com/jimhigson/head-over-heels-online/commit/48ab4ac5a6238b65a9c74746a111d2003d750956))
* switches/buttons/timers can enable/disable each other ([#1125](https://github.com/jimhigson/head-over-heels-online/issues/1125)) ([3e3f016](https://github.com/jimhigson/head-over-heels-online/commit/3e3f0168f884acf3f4f69ee388cba6bf3e4bf48b))
* Update CRT filter to latest ([#1072](https://github.com/jimhigson/head-over-heels-online/issues/1072)) ([9ef3c53](https://github.com/jimhigson/head-over-heels-online/commit/9ef3c53a61d49bc86a1c7bb9ebd54336775bb283))
* upscaled smooth sprites ([#1097](https://github.com/jimhigson/head-over-heels-online/issues/1097)) ([a5c0a84](https://github.com/jimhigson/head-over-heels-online/commit/a5c0a843547c8b51b74fe9e90e423bcf1ea5c7be))
* wider light beams emitted from lamps mean mirrors can be used to pen in monsters ([#1165](https://github.com/jimhigson/head-over-heels-online/issues/1165)) ([612b635](https://github.com/jimhigson/head-over-heels-online/commit/612b635fdc0f5077bdfcc24c4313e57ca9f59be5))


### Bug Fixes

* bug in monaco crashing, and also a bug rendering the editor in rooms with mirrors ([#1200](https://github.com/jimhigson/head-over-heels-online/issues/1200)) ([bd5e4c0](https://github.com/jimhigson/head-over-heels-online/commit/bd5e4c050454f489700ddc378026daa8a9eef96a))
* bug when travelling vertically between different-sized rooms ([#1214](https://github.com/jimhigson/head-over-heels-online/issues/1214)) ([5157d5a](https://github.com/jimhigson/head-over-heels-online/commit/5157d5af3f9ff2dda52a646932df57dc7c4bc0f0))
* bug where a lift could be pushed out of bounds ([#1226](https://github.com/jimhigson/head-over-heels-online/issues/1226)) ([b633f88](https://github.com/jimhigson/head-over-heels-online/commit/b633f88c1226d9e3b64385e937deb51121e59d7f))
* bug where items continue to play scrape sound after colliding, and some collisions were missing the bump sound ([#1151](https://github.com/jimhigson/head-over-heels-online/issues/1151)) ([1a1c5c4](https://github.com/jimhigson/head-over-heels-online/commit/1a1c5c471860d8310e17a300c40b8dab9da6e76f))
* bug where items in a row along y would get poorly distributed hashes, making them animate in-sync instead of looking random ([#1215](https://github.com/jimhigson/head-over-heels-online/issues/1215)) ([6b18c22](https://github.com/jimhigson/head-over-heels-online/commit/6b18c22d91c8b9d3ae30b38746f85506a5bb31d0))
* bug where jumping and walking with an item on top of the player failed to get them out from under it ([#1152](https://github.com/jimhigson/head-over-heels-online/issues/1152)) ([c6a1707](https://github.com/jimhigson/head-over-heels-online/commit/c6a17079272da288b4053d274e1d006d9c1c0992))
* consistent pushing and collisions at every frame rate ([#1203](https://github.com/jimhigson/head-over-heels-online/issues/1203)) ([b5e029e](https://github.com/jimhigson/head-over-heels-online/commit/b5e029ea2db5ca5327b5dde675cf4fcfe0c75736))
* crash on collecting crown if sound not loaded ([#1149](https://github.com/jimhigson/head-over-heels-online/issues/1149)) ([1bb4769](https://github.com/jimhigson/head-over-heels-online/commit/1bb47696f54c8608648a4f0992c0712f727bab19))
* emitters only make their sound when they emit ([#1219](https://github.com/jimhigson/head-over-heels-online/issues/1219)) ([9cacdb6](https://github.com/jimhigson/head-over-heels-online/commit/9cacdb67bdadba99b8d0b8a6df1154caa95c6db0))
* guided-review poll freeze, spurious autosave, remaining colours ([#1090](https://github.com/jimhigson/head-over-heels-online/issues/1090)) ([cc57c28](https://github.com/jimhigson/head-over-heels-online/commit/cc57c288982899c2e1d5e1b1d7d80ccc20717418))
* guided-review syncs closed panels too ([#1088](https://github.com/jimhigson/head-over-heels-online/issues/1088)) ([f71bbc8](https://github.com/jimhigson/head-over-heels-online/commit/f71bbc888ecb0a178a390771ecb224ba4fca7510))
* initialise all required item state fields ([#1115](https://github.com/jimhigson/head-over-heels-online/issues/1115)) ([45b409a](https://github.com/jimhigson/head-over-heels-online/commit/45b409a3f528a2dc1724efea9bde3f4ab189b8fc))
* items ride descending lifts without skipping or falling off ([#1134](https://github.com/jimhigson/head-over-heels-online/issues/1134)) ([9f1686d](https://github.com/jimhigson/head-over-heels-online/commit/9f1686dbc95778b4ab5d5468bf0c7d734e7df714))
* leaving a moving lift keeps its vertical speed ([#1135](https://github.com/jimhigson/head-over-heels-online/issues/1135)) ([958c9c8](https://github.com/jimhigson/head-over-heels-online/commit/958c9c896d4ce6a44cdfe46237244c86339079f1))
* moonbase windows after camera turns ([#1210](https://github.com/jimhigson/head-over-heels-online/issues/1210)) ([ee543a8](https://github.com/jimhigson/head-over-heels-online/commit/ee543a8af999538f3c97d7a6231104fdfd0bde05))
* scenery players glide and fall like playable characters ([#1136](https://github.com/jimhigson/head-over-heels-online/issues/1136)) ([fbff1cc](https://github.com/jimhigson/head-over-heels-online/commit/fbff1ccde9a5589b4e911fb210a3fb2f4b016c26))
* show mouse pointer over cheats menu etc ([#1164](https://github.com/jimhigson/head-over-heels-online/issues/1164)) ([77adc32](https://github.com/jimhigson/head-over-heels-online/commit/77adc32d4df632ee7fe658035beddae864411760))
* upscaled css sprites keep the sheet's display-p3 colours ([#1103](https://github.com/jimhigson/head-over-heels-online/issues/1103)) ([2436998](https://github.com/jimhigson/head-over-heels-online/commit/24369982604916d8da2398dc047a13cd683e22da))
* upscaling survives gpu context loss, vr audio sample rate ([#1220](https://github.com/jimhigson/head-over-heels-online/issues/1220)) ([b128397](https://github.com/jimhigson/head-over-heels-online/commit/b128397e56cc29b86cebd1a957686ded41d87e49))
* walls and door parts can be stood on ([#1212](https://github.com/jimhigson/head-over-heels-online/issues/1212)) ([6ea82ea](https://github.com/jimhigson/head-over-heels-online/commit/6ea82ea7024bdacc61551741496ef1c6996138ff))


### Sprite Changes

* new sprites for light beam terminus ([#1155](https://github.com/jimhigson/head-over-heels-online/issues/1155)) ([d31f97b](https://github.com/jimhigson/head-over-heels-online/commit/d31f97bd577f19eacb032b5da4faac48bbfd7e19))
* new sprites for light beams ([#1154](https://github.com/jimhigson/head-over-heels-online/issues/1154)) ([9ca7a17](https://github.com/jimhigson/head-over-heels-online/commit/9ca7a17ad9ebc301b466ae2be524d34592e1f0aa))
* recoloured mojo to flash ([#1225](https://github.com/jimhigson/head-over-heels-online/issues/1225)) ([4c88f03](https://github.com/jimhigson/head-over-heels-online/commit/4c88f0393c6dc685dddc8978e25683d1a7d72dc6))


### Level Editor

* allow dragging from the map to open rooms ([#1180](https://github.com/jimhigson/head-over-heels-online/issues/1180)) ([4dc2b7c](https://github.com/jimhigson/head-over-heels-online/commit/4dc2b7ce5fa4f52a4dbb8c91bd01cf5e9c8f6682))
* allow item tool to create new items only where valid ([#1185](https://github.com/jimhigson/head-over-heels-online/issues/1185)) ([51e9f0d](https://github.com/jimhigson/head-over-heels-online/commit/51e9f0ddc9245665fd45682f12ac5de495c1cfa7))
* auto-fix several campaign issues with doors to rooms that don't exist, formalise doors and teleporters to nowhere as placeholder values ([#1153](https://github.com/jimhigson/head-over-heels-online/issues/1153)) ([143c6fb](https://github.com/jimhigson/head-over-heels-online/commit/143c6fb03b87552a57f7ae071d35d18ce22d4504))
* cmd-k finds commands by their synonyms ([#1144](https://github.com/jimhigson/head-over-heels-online/issues/1144)) ([b875f32](https://github.com/jimhigson/head-over-heels-online/commit/b875f32d7b5ffb23ecc579bd5291e105f7b29edc))
* cmd-k menu has history of recent items, and also better searches ([#1250](https://github.com/jimhigson/head-over-heels-online/issues/1250)) ([5a9644f](https://github.com/jimhigson/head-over-heels-online/commit/5a9644f966abe7c4340af2a34f3d6e0015bda1f8))
* context menu entries for block deadliness, styles and select all of a type ([#1195](https://github.com/jimhigson/head-over-heels-online/issues/1195)) ([2a76238](https://github.com/jimhigson/head-over-heels-online/commit/2a76238e2a6244367d6c7b57157598d13cd4d028))
* context menu item to snap items to grid ([#1186](https://github.com/jimhigson/head-over-heels-online/issues/1186)) ([e186339](https://github.com/jimhigson/head-over-heels-online/commit/e1863397c95db9b059ba4e9877eae23954e6dc78))
* conveyor direction in context menu ([#1206](https://github.com/jimhigson/head-over-heels-online/issues/1206)) ([f5aef51](https://github.com/jimhigson/head-over-heels-online/commit/f5aef51c59cba55d61beb927f1bc39b090d8ed74))
* door tool in the editor flickering when it changes the size of the room rendering ([#1150](https://github.com/jimhigson/head-over-heels-online/issues/1150)) ([eebfcf1](https://github.com/jimhigson/head-over-heels-online/commit/eebfcf13a1788897902460ebabe16859703f7e82))
* drag items onto another room on the map to move them there ([#1120](https://github.com/jimhigson/head-over-heels-online/issues/1120)) ([c97abdd](https://github.com/jimhigson/head-over-heels-online/commit/c97abddabcae360025ed65649b60a71992995614))
* each open room gets its own camera angle ([#1174](https://github.com/jimhigson/head-over-heels-online/issues/1174)) ([87126a1](https://github.com/jimhigson/head-over-heels-online/commit/87126a143dbb521348e34472654d56cb1d49f303))
* editor webmcp server and bugfixes ([#1106](https://github.com/jimhigson/head-over-heels-online/issues/1106)) ([0f21dfd](https://github.com/jimhigson/head-over-heels-online/commit/0f21dfde98103c237df65255e182e00b310f41d5))
* fix bug where inserting a room sometimes made an impossible door outside of the room bounds ([#1119](https://github.com/jimhigson/head-over-heels-online/issues/1119)) ([29f9f67](https://github.com/jimhigson/head-over-heels-online/commit/29f9f67fbd562a6ee0ce8fe77f086d9952637692))
* fix bug where map sometimes got door geometry wrong; warn on redundant properties on door ([#1118](https://github.com/jimhigson/head-over-heels-online/issues/1118)) ([4c99d16](https://github.com/jimhigson/head-over-heels-online/commit/4c99d166749ac0c79ba453ef006e1060e4bb4a6e))
* fix various bugs ([#1172](https://github.com/jimhigson/head-over-heels-online/issues/1172)) ([c51e7e3](https://github.com/jimhigson/head-over-heels-online/commit/c51e7e3a5b55169e92fb485d2928cbbc018e57df))
* getRoomItems webmcp tool with item patterns ([#1127](https://github.com/jimhigson/head-over-heels-online/issues/1127)) ([e744bfe](https://github.com/jimhigson/head-over-heels-online/commit/e744bfe248997c0ea754b63a0bd595f05a88859e))
* login failure states share one message with retry ([#1234](https://github.com/jimhigson/head-over-heels-online/issues/1234)) ([789ab23](https://github.com/jimhigson/head-over-heels-online/commit/789ab2321693f1896973000c798ffaf91a65d352))
* make editor easily openable on a specific room from cheats in the game ([#1217](https://github.com/jimhigson/head-over-heels-online/issues/1217)) ([63a45c1](https://github.com/jimhigson/head-over-heels-online/commit/63a45c14a9780b25b5763da15bca9e8af8572166))
* minimal validation for markdown in scroll items ([#1216](https://github.com/jimhigson/head-over-heels-online/issues/1216)) ([fce8eb9](https://github.com/jimhigson/head-over-heels-online/commit/fce8eb966925d65fe0f65939b1ea4b46d13ac271))
* open play tests without an opener, in their own process ([#1129](https://github.com/jimhigson/head-over-heels-online/issues/1129)) ([83f37d4](https://github.com/jimhigson/head-over-heels-online/commit/83f37d454b0c46427a28122d92630d1762e02c5f))
* open rooms in tabs, each keeping its own selection ([#1126](https://github.com/jimhigson/head-over-heels-online/issues/1126)) ([ffc6a26](https://github.com/jimhigson/head-over-heels-online/commit/ffc6a26aa3446820a11cd5fd97db69d49efc343b))
* per-tab zoom and pan, and the door option, kept in the store ([#1143](https://github.com/jimhigson/head-over-heels-online/issues/1143)) ([f91a1dd](https://github.com/jimhigson/head-over-heels-online/commit/f91a1dd8a5170ac36be6ce83d6da2ff8ee15d2a9))
* playtest at any game url, remembered for next time ([#1228](https://github.com/jimhigson/head-over-heels-online/issues/1228)) ([6c3a0a7](https://github.com/jimhigson/head-over-heels-online/commit/6c3a0a7550c48cc23b18b40856b62bc0dd378771))
* playtest url validation accepts relative urls and dedupes game urls ([#1235](https://github.com/jimhigson/head-over-heels-online/issues/1235)) ([aa1a6e8](https://github.com/jimhigson/head-over-heels-online/commit/aa1a6e85aad589438b0561b70f87f3c831f46119))
* refactor to separate tabs and open rooms ([#1173](https://github.com/jimhigson/head-over-heels-online/issues/1173)) ([f85def5](https://github.com/jimhigson/head-over-heels-online/commit/f85def504a86b37b3207ac1a48a4a9f33bdb322e))
* rename a room by clicking its front tab ([#1142](https://github.com/jimhigson/head-over-heels-online/issues/1142)) ([af44157](https://github.com/jimhigson/head-over-heels-online/commit/af441572bab8d3804ef9fe0daa1b54b66159212e))
* retry button when the login server can't be reached ([#1229](https://github.com/jimhigson/head-over-heels-online/issues/1229)) ([24d381f](https://github.com/jimhigson/head-over-heels-online/commit/24d381f39bb8dfaf0a8250f7c85b5426751da80a))
* room editing panes can be split and rearranged ([#1175](https://github.com/jimhigson/head-over-heels-online/issues/1175)) ([7273022](https://github.com/jimhigson/head-over-heels-online/commit/7273022337b7b1e1cbf16e259d4073a7314bfd78))
* rotating items works for more item types ([#1179](https://github.com/jimhigson/head-over-heels-online/issues/1179)) ([6c660ff](https://github.com/jimhigson/head-over-heels-online/commit/6c660ff2fde5b85202a2ee78fb927a44f7c1a8eb))
* show crosshairs for selected or hovered items ([#1187](https://github.com/jimhigson/head-over-heels-online/issues/1187)) ([44dbe61](https://github.com/jimhigson/head-over-heels-online/commit/44dbe6117e11fb57312e1827863515729c4c37c2))
* show ghosts for lift top/bottom, also for emitters ([#1196](https://github.com/jimhigson/head-over-heels-online/issues/1196)) ([cb01c58](https://github.com/jimhigson/head-over-heels-online/commit/cb01c58855e6c45a102e3ff8a95c894d28f73721))
* show the build's version and branch in the menu bar ([#1130](https://github.com/jimhigson/head-over-heels-online/issues/1130)) ([6905b3b](https://github.com/jimhigson/head-over-heels-online/commit/6905b3bdc48c068d2f4c36e78ee4835a58c53137))
* use front tab full name if have room, but not enough room for all to be full name variant ([#1218](https://github.com/jimhigson/head-over-heels-online/issues/1218)) ([d41e9e3](https://github.com/jimhigson/head-over-heels-online/commit/d41e9e3957e2228edeb84d43272e434952875488))
* validate overlapping/colliding items in campaign, refactor ToolHandlers to be redux thunk-based, previewed edits can now be stored per-room ([#1181](https://github.com/jimhigson/head-over-heels-online/issues/1181)) ([f5b59da](https://github.com/jimhigson/head-over-heels-online/commit/f5b59da0797bc641db08fa1dced7270a2c8ad60b))
* whole-window menu bar, and feedback when the login server can't be reached ([#1128](https://github.com/jimhigson/head-over-heels-online/issues/1128)) ([c4e4e5a](https://github.com/jimhigson/head-over-heels-online/commit/c4e4e5a3b29c1f951cd53f1d9bf920de34c4c3dd))


### Miscellaneous

* brotli db backups with dedicated r2 key ([#1123](https://github.com/jimhigson/head-over-heels-online/issues/1123)) ([d552221](https://github.com/jimhigson/head-over-heels-online/commit/d552221dd27e07cc58f3cb191394a4be677a29e0))
* db backups as single flat tar.br ([#1124](https://github.com/jimhigson/head-over-heels-online/issues/1124)) ([bb53841](https://github.com/jimhigson/head-over-heels-online/commit/bb5384139d8c9b9bf65c2814035ff3b55183a50c))
* guided-review icon controls, vscode link, copy path ([#1093](https://github.com/jimhigson/head-over-heels-online/issues/1093)) ([71f906f](https://github.com/jimhigson/head-over-heels-online/commit/71f906fd8f0f5dceeb16184b22d1384c1b0b507d))
* guided-review vscode palette, generic font, sticky sidebar ([#1091](https://github.com/jimhigson/head-over-heels-online/issues/1091)) ([7488677](https://github.com/jimhigson/head-over-heels-online/commit/7488677d9a9eb5485e5933cae5704ad32fe7df5a))
* make dougmencken data an optional dependency ([#1114](https://github.com/jimhigson/head-over-heels-online/issues/1114)) ([ed82279](https://github.com/jimhigson/head-over-heels-online/commit/ed822792236c1b3f1c4b613495aced566dfb3ce6))
* nightly db backups to r2 ([#1122](https://github.com/jimhigson/head-over-heels-online/issues/1122)) ([cf86dfb](https://github.com/jimhigson/head-over-heels-online/commit/cf86dfb78b7cd3b5d7b3a3385f02b42d59594679))
* remove guided-review skill, now its own repo ([#1094](https://github.com/jimhigson/head-over-heels-online/issues/1094)) ([0155784](https://github.com/jimhigson/head-over-heels-online/commit/01557845efb039ac2960ba24431f4876f08fc45f))
* size-neutral dependency upgrades ([#1177](https://github.com/jimhigson/head-over-heels-online/issues/1177)) ([8bda0cf](https://github.com/jimhigson/head-over-heels-online/commit/8bda0cfec47b67ba04c531a427c5b5b3c0c5031c))
* software pointer follows the mouse at full frame rate ([#1213](https://github.com/jimhigson/head-over-heels-online/issues/1213)) ([ec70fe8](https://github.com/jimhigson/head-over-heels-online/commit/ec70fe88763b28b4bb7a63fc6070bbd74953c16d))
* supabase cli 3.5, regenerate db types, drop deprecated options ([#1224](https://github.com/jimhigson/head-over-heels-online/issues/1224)) ([2dd73fb](https://github.com/jimhigson/head-over-heels-online/commit/2dd73fb5d0463e5039bfdc12b56c74c3faf84334))
* update skill for shepherding PRs into main ([#1163](https://github.com/jimhigson/head-over-heels-online/issues/1163)) ([8081aee](https://github.com/jimhigson/head-over-heels-online/commit/8081aee5b8a26f4df36d8d2cf8a99c5def85d4d4))
* upgrade preact to 11.2 ([#1170](https://github.com/jimhigson/head-over-heels-online/issues/1170)) ([0c384bd](https://github.com/jimhigson/head-over-heels-online/commit/0c384bde981e00778e6231ad32a1a8e62df819c2))
* use typescript 7.1 nightly in vs code (6 was getting too slow) ([#1112](https://github.com/jimhigson/head-over-heels-online/issues/1112)) ([86b997f](https://github.com/jimhigson/head-over-heels-online/commit/86b997f6453d8014cf26f7cefbf91a555ced295b))
* vite 8.3, with pixi off the menu load path ([#1159](https://github.com/jimhigson/head-over-heels-online/issues/1159)) ([93eac4f](https://github.com/jimhigson/head-over-heels-online/commit/93eac4ff5740da6b1f1515a2b574666672f37e9e))
* write-e2e skill, with debug-e2e pointing at it ([#1095](https://github.com/jimhigson/head-over-heels-online/issues/1095)) ([c7cb1f7](https://github.com/jimhigson/head-over-heels-online/commit/c7cb1f77bbc553e45acb82018227fb5c3b2fad71))

## [27.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v26.0.0...v27.0.0) (2026-08-23)


### Features

* animated transitions when switching camera angles ([#1009](https://github.com/jimhigson/head-over-heels-online/issues/1009)) ([95b8b53](https://github.com/jimhigson/head-over-heels-online/commit/95b8b53258403c7c9f4ea44c3582149680929d83))
* camera rotation speed follows the game speed setting ([#1035](https://github.com/jimhigson/head-over-heels-online/issues/1035)) ([47158f1](https://github.com/jimhigson/head-over-heels-online/commit/47158f194039efff67e8936be41ce5c90682dc2e))
* pixelated software mouse pointer ([#1047](https://github.com/jimhigson/head-over-heels-online/issues/1047)) ([231c37d](https://github.com/jimhigson/head-over-heels-online/commit/231c37dd498bbb2b06bf4507155aa613fc525b3c))


### Bug Fixes

* calculate z-order per-frame by continuous camera angle, fixes incorrect z-index during camera angle transitions ([#1049](https://github.com/jimhigson/head-over-heels-online/issues/1049)) ([61a65ff](https://github.com/jimhigson/head-over-heels-online/commit/61a65ffa9e3bcfe2f708f12a77f2688d3486653f))
* cheats room shortcuts crash campaigns without those rooms ([#1066](https://github.com/jimhigson/head-over-heels-online/issues/1066)) ([27fb3c3](https://github.com/jimhigson/head-over-heels-online/commit/27fb3c346185130793d5cd4ded9a0b0631cc4788))
* fix editor not picking what is pointed at correctly now that room renderer owns the render boxes ([#1061](https://github.com/jimhigson/head-over-heels-online/issues/1061)) ([a2e2e9e](https://github.com/jimhigson/head-over-heels-online/commit/a2e2e9eea50f5dc48417ad99e3941a4215e10db4))
* floors render aligned with pixel grid ([#1022](https://github.com/jimhigson/head-over-heels-online/issues/1022)) ([4c4e4fc](https://github.com/jimhigson/head-over-heels-online/commit/4c4e4fcdfc001ec57a1c36808145caf98ed9260c))
* misformed markdown in headings ([#1046](https://github.com/jimhigson/head-over-heels-online/issues/1046)) ([87dde34](https://github.com/jimhigson/head-over-heels-online/commit/87dde348fce30dd0856f1962797c898914afea6e))
* mobile room vertical centring at rotated angles ([#1043](https://github.com/jimhigson/head-over-heels-online/issues/1043)) ([7621455](https://github.com/jimhigson/head-over-heels-online/commit/762145521c0f5424141c8090e20a5e81ec05298e))
* pin chromium subpixel font positioning for deterministic CI text ([#1041](https://github.com/jimhigson/head-over-heels-online/issues/1041)) ([240188c](https://github.com/jimhigson/head-over-heels-online/commit/240188cabdb69d63680b94796a1216b85006793c))
* quick keypresses ignored while a menu is open ([#1064](https://github.com/jimhigson/head-over-heels-online/issues/1064)) ([3daa7d1](https://github.com/jimhigson/head-over-heels-online/commit/3daa7d170d3b5ed1dafbc918f05e930278b99678))
* save the game on pagehide as well as beforeunload ([#1065](https://github.com/jimhigson/head-over-heels-online/issues/1065)) ([50bcac0](https://github.com/jimhigson/head-over-heels-online/commit/50bcac0b7262839dc9215049a366e4d7eff60179))
* send only scalar properties in umami events ([#992](https://github.com/jimhigson/head-over-heels-online/issues/992)) ([7230354](https://github.com/jimhigson/head-over-heels-online/commit/7230354d17e371e1dac739f05b19ebb226921958))
* trace font glyphs as outlines with real counters, not rectangle lists ([#1024](https://github.com/jimhigson/head-over-heels-online/issues/1024)) ([c50e159](https://github.com/jimhigson/head-over-heels-online/commit/c50e15999e6148cf19575610bfe43f9a965e32d4))
* track room visits once per game, drop redundant event props ([#1073](https://github.com/jimhigson/head-over-heels-online/issues/1073)) ([c68cfb5](https://github.com/jimhigson/head-over-heels-online/commit/c68cfb5041b9768923f63fff1dc67c8363c91807))


### Sprite Changes

* world-fixed lighting via camera-angle flips ([#1018](https://github.com/jimhigson/head-over-heels-online/issues/1018)) ([e48b89c](https://github.com/jimhigson/head-over-heels-online/commit/e48b89cff60c5c58b63db3a19208c8f4a41a453d))


### Miscellaneous

* add guided-review skill ([#1048](https://github.com/jimhigson/head-over-heels-online/issues/1048)) ([7695542](https://github.com/jimhigson/head-over-heels-online/commit/769554271dc114714b0f37c1167922e93b94080f))
* add skill for shepherding PRs ([#1013](https://github.com/jimhigson/head-over-heels-online/issues/1013)) ([1defe66](https://github.com/jimhigson/head-over-heels-online/commit/1defe66158bd27672827c7ec1d7a250cec64207e))
* add to cheats menu ability to log z graph ([#1010](https://github.com/jimhigson/head-over-heels-online/issues/1010)) ([c4c8b00](https://github.com/jimhigson/head-over-heels-online/commit/c4c8b001ecf23d91c29c8f82775dde0c2db6a61d))
* bump pnpm to 11.20.0 ([#1068](https://github.com/jimhigson/head-over-heels-online/issues/1068)) ([3904dd7](https://github.com/jimhigson/head-over-heels-online/commit/3904dd7ca8f4acf58cd3fe79c1cad651328b0f8c))
* fix pre-commit hook SIGPIPE race in worktrees ([#1038](https://github.com/jimhigson/head-over-heels-online/issues/1038)) ([f97c46d](https://github.com/jimhigson/head-over-heels-online/commit/f97c46d2914c380d3c3dd8ea8863a0a806041527))
* fix pre-commit pathspecs so nested files are linted ([#1054](https://github.com/jimhigson/head-over-heels-online/issues/1054)) ([e0b85cd](https://github.com/jimhigson/head-over-heels-online/commit/e0b85cd75b9d30b7981ba7f83931b6ebee0bb8d6))
* guided-review autosave, url state, image-diff and contents polish ([#1086](https://github.com/jimhigson/head-over-heels-online/issues/1086)) ([1094ad9](https://github.com/jimhigson/head-over-heels-online/commit/1094ad9d5ede5f327cc353dd5ee9db2d7aaa4375))
* guided-review contents sidebar, foldable files, ticks in a file ([#1078](https://github.com/jimhigson/head-over-heels-online/issues/1078)) ([5444e6e](https://github.com/jimhigson/head-over-heels-online/commit/5444e6e082491b128037f82bdd6a9eae814d515c))
* guided-review contents views, size chips ([#1084](https://github.com/jimhigson/head-over-heels-online/issues/1084)) ([0e451ad](https://github.com/jimhigson/head-over-heels-online/commit/0e451add8dad82cfe2d28eb93c89bbe62bcce41e))
* guided-review image diff flick mode ([#1082](https://github.com/jimhigson/head-over-heels-online/issues/1082)) ([0fb20d3](https://github.com/jimhigson/head-over-heels-online/commit/0fb20d38f13cce00f3cd50d667363db4a121a224))
* guided-review image diffs, one-page PR stacks, local monaco ([#1081](https://github.com/jimhigson/head-over-heels-online/issues/1081)) ([b8b3f93](https://github.com/jimhigson/head-over-heels-online/commit/b8b3f93a48fd11feb59974d22c76669debc6dbd4))
* guided-review read-only builds with sandbox callout ([#1076](https://github.com/jimhigson/head-over-heels-online/issues/1076)) ([6dbd213](https://github.com/jimhigson/head-over-heels-online/commit/6dbd2133cc719e016cb489a3557a488d726c1028))
* guided-review skill rewritten in typescript ([88a5339](https://github.com/jimhigson/head-over-heels-online/commit/88a53396305ce9217fc9d9c52cc21b8a08302e76))
* guided-review skill serves an inline-diff reading order ([#1060](https://github.com/jimhigson/head-over-heels-online/issues/1060)) ([96e5cd5](https://github.com/jimhigson/head-over-heels-online/commit/96e5cd5aa7c603e2a39317665af8ec07d2c7ab5e))
* pnpm dev opens tmux servers in a new window ([#991](https://github.com/jimhigson/head-over-heels-online/issues/991)) ([37784e8](https://github.com/jimhigson/head-over-heels-online/commit/37784e847965e0c556bde03c12e1a8a7f7f20410))
* show branch and pr number on netlify deploy previews ([#1034](https://github.com/jimhigson/head-over-heels-online/issues/1034)) ([8c6710b](https://github.com/jimhigson/head-over-heels-online/commit/8c6710bd813b7e1e49a9285f86d66fe841cb920b))
* snapshot diff report version chooser and typed viewer ([#1056](https://github.com/jimhigson/head-over-heels-online/issues/1056)) ([ba135b9](https://github.com/jimhigson/head-over-heels-online/commit/ba135b9fe2a89fe7ad007371cb1416dd0dba2308))
* speed up pre-commit hook and upgrade linters ([#1029](https://github.com/jimhigson/head-over-heels-online/issues/1029)) ([c45584d](https://github.com/jimhigson/head-over-heels-online/commit/c45584d9d31de448efd71b4a5882ea66b0190d2c))
* update several e2e snapshots ([#1014](https://github.com/jimhigson/head-over-heels-online/issues/1014)) ([9633477](https://github.com/jimhigson/head-over-heels-online/commit/963347775e6f5822127c8e0afb984b66d5de73ca))

## [26.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v25.0.0...v26.0.0) (2026-07-07)


### Features

* describe the crowns dialog and its loading state for assistive tech ([#984](https://github.com/jimhigson/head-over-heels-online/issues/984)) ([8d85969](https://github.com/jimhigson/head-over-heels-online/commit/8d85969551aaac8d6172d2b93fed90a5c995c5ba))
* moonbase window walls automatically transparent when another floor is behind them ([#986](https://github.com/jimhigson/head-over-heels-online/issues/986)) ([5e3c962](https://github.com/jimhigson/head-over-heels-online/commit/5e3c9628ffa764b4aa90687b5a0c306a33f7201e))
* on-screen camera-rotate buttons on the hud for touch devices ([#985](https://github.com/jimhigson/head-over-heels-online/issues/985)) ([0c8394b](https://github.com/jimhigson/head-over-heels-online/commit/0c8394bcd74c6806eea6305ece7e8d9c08fe3d1b))
* rotatable camera at 90º intervals ([#977](https://github.com/jimhigson/head-over-heels-online/issues/977)) ([a20d807](https://github.com/jimhigson/head-over-heels-online/commit/a20d807963a615825777fa8f672c8ae4001add0d))


### Bug Fixes

* fullscreen game on iPhone PWA more reliable ([#969](https://github.com/jimhigson/head-over-heels-online/issues/969)) ([9944435](https://github.com/jimhigson/head-over-heels-online/commit/9944435ac45c1170b6d27f1aea24ac83ae75b5e5))
* release-please branch also gets updates to true site size report on any push to main ([#989](https://github.com/jimhigson/head-over-heels-online/issues/989)) ([5c0b1e4](https://github.com/jimhigson/head-over-heels-online/commit/5c0b1e4a6a532a77b902f8e7f9e856275cba2a75))
* sprites on the map in Safari now render properly, working around some Safari bugs with foreignObject in svg ([#979](https://github.com/jimhigson/head-over-heels-online/issues/979)) ([dd19dc5](https://github.com/jimhigson/head-over-heels-online/commit/dd19dc5c04cb60d29a80e00127de44c3deb3e93d))


### Sprite Changes

* reduce repetition on spritesheets ([#974](https://github.com/jimhigson/head-over-heels-online/issues/974)) ([e95abdd](https://github.com/jimhigson/head-over-heels-online/commit/e95abdd5b4a31b2b8264f207e1d9e4f6c360566e))


### Level Editor

* better reporting of json schema validation errors in rooms ([#987](https://github.com/jimhigson/head-over-heels-online/issues/987)) ([0af99bd](https://github.com/jimhigson/head-over-heels-online/commit/0af99bd524580e1d9f0dea82d12d98fad5412541))
* fix bugs when saving over another campaign, plus ux improvements for "Save As" ([#980](https://github.com/jimhigson/head-over-heels-online/issues/980)) ([6bccd76](https://github.com/jimhigson/head-over-heels-online/commit/6bccd7639ac49b645eac83de18c19bdd54b183c1))
* full-pane room editing area with continuous pan and zoom ([#981](https://github.com/jimhigson/head-over-heels-online/issues/981)) ([1ce6f5b](https://github.com/jimhigson/head-over-heels-online/commit/1ce6f5ba59e40938634e92f61e689730c3a1ec81))
* only show auth that is set up (duh) ([#965](https://github.com/jimhigson/head-over-heels-online/issues/965)) ([fefc550](https://github.com/jimhigson/head-over-heels-online/commit/fefc550dd1340af9fbad7a2559d03b3af9ca13bf))


### Miscellaneous

* add an "open map" perf mark and measure it in the true-site-size journey ([#973](https://github.com/jimhigson/head-over-heels-online/issues/973)) ([a1f0ff1](https://github.com/jimhigson/head-over-heels-online/commit/a1f0ff1f77305b03de2f75d048fc84cea3805a3d))
* save game compat e2e ([#983](https://github.com/jimhigson/head-over-heels-online/issues/983)) ([eb9d34c](https://github.com/jimhigson/head-over-heels-online/commit/eb9d34c96b42e2d25a13ed8416c7a08329c07cfa))
* show git branch on main dialog ([#990](https://github.com/jimhigson/head-over-heels-online/issues/990)) ([db8deb3](https://github.com/jimhigson/head-over-heels-online/commit/db8deb3738c65b281fd4c937980f20c4873521d0))

## [25.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v24.0.0...v25.0.0) (2026-06-26)


### Features

* monaco text editor in hoh editor more customised to look like the rest of the app ([#959](https://github.com/jimhigson/head-over-heels-online/issues/959)) ([711b7cc](https://github.com/jimhigson/head-over-heels-online/commit/711b7cce4dcf6b23efc9857da54de5f3f3df3046))


### Bug Fixes

* do not hide items that fall below floors of type none, since this breaks rendering in sequel rooms with mixed floors ([#958](https://github.com/jimhigson/head-over-heels-online/issues/958)) ([e367d14](https://github.com/jimhigson/head-over-heels-online/commit/e367d14ce777f50cf4ead637a1e5625cb94fdac5))
* handle webgl context correctly - fixes bug where textures are not shown sometimes ([#952](https://github.com/jimhigson/head-over-heels-online/issues/952)) ([5bef439](https://github.com/jimhigson/head-over-heels-online/commit/5bef439869b6b9c0c5f8f62aab2a2089b92fa075))


### Level Editor

* auto-fix some json schema violations ([#957](https://github.com/jimhigson/head-over-heels-online/issues/957)) ([c3bb86c](https://github.com/jimhigson/head-over-heels-online/commit/c3bb86cba95197a4dc6dd0ba32de2be977332907))
* new campaign does not start in error ([#955](https://github.com/jimhigson/head-over-heels-online/issues/955)) ([09d7f5e](https://github.com/jimhigson/head-over-heels-online/commit/09d7f5e2a07f31e1f83cb898822cd2a15e879856))
* show warnings when not on the latest version of a campaign ([#962](https://github.com/jimhigson/head-over-heels-online/issues/962)) ([950e94e](https://github.com/jimhigson/head-over-heels-online/commit/950e94e79b3d09d30fbf902950b4e9c29192524a))
* validate and fix campaign json errors ([#953](https://github.com/jimhigson/head-over-heels-online/issues/953)) ([84f4076](https://github.com/jimhigson/head-over-heels-online/commit/84f40766d55841bd159161a67f5b80bde8965cff))

## [24.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v23.0.0...v24.0.0) (2026-06-21)


### Bug Fixes

* recover from WebGL context loss by saving and remounting the game on a fresh canvas ([#946](https://github.com/jimhigson/head-over-heels-online/issues/946)) ([1242d06](https://github.com/jimhigson/head-over-heels-online/commit/1242d066b9c1ead22d63b61743b6bdb4f57fe99e))
* structural fix for missing texture bug, moving ownership of spritesheet variants out of the game page component, which is never unmounted, and into the management of the running game, which is torn down when the game ends ([#950](https://github.com/jimhigson/head-over-heels-online/issues/950)) ([67e6bad](https://github.com/jimhigson/head-over-heels-online/commit/67e6badeb537135c19d12005a61422ad721b69ed))

## [23.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v22.0.0...v23.0.0) (2026-06-19)


### Features

* add menu item to clear all data ([#836](https://github.com/jimhigson/head-over-heels-online/issues/836)) ([58e373b](https://github.com/jimhigson/head-over-heels-online/commit/58e373b528624f9a9c659c539301e869000744e8))
* add runtime environment to the error report, with dialog snapshot test ([#898](https://github.com/jimhigson/head-over-heels-online/issues/898)) ([17ec31f](https://github.com/jimhigson/head-over-heels-online/commit/17ec31f3ba5a38d9e2bdde60426a61a613c6f3fc))
* add timer item type ([#840](https://github.com/jimhigson/head-over-heels-online/issues/840)) ([f3ea6d0](https://github.com/jimhigson/head-over-heels-online/commit/f3ea6d06cc7f4e74d039677fed2df7c5c7480913))
* deadly blocks can be disabled ([#848](https://github.com/jimhigson/head-over-heels-online/issues/848)) ([e8baf8e](https://github.com/jimhigson/head-over-heels-online/commit/e8baf8e0466ad2c6c1484e7289256a17c27f839f))
* death/respawn animation, dialog, and sound effect ([#862](https://github.com/jimhigson/head-over-heels-online/issues/862)) ([29fe204](https://github.com/jimhigson/head-over-heels-online/commit/29fe204730e40712a1db8dfa6f6f81573235e5a6))
* extra frame in spring animation ([#833](https://github.com/jimhigson/head-over-heels-online/issues/833)) ([1587a41](https://github.com/jimhigson/head-over-heels-online/commit/1587a41e1c2f1fb581e05cf78d6b30ac2b157440))
* fired doughnuts can make balls/pucks roll/slide when fired into them ([#830](https://github.com/jimhigson/head-over-heels-online/issues/830)) ([350e460](https://github.com/jimhigson/head-over-heels-online/commit/350e4600e6c3a5908cc152adeee537876d3cf87c))
* improved movement for monsters that move towards the player ([#831](https://github.com/jimhigson/head-over-heels-online/issues/831)) ([941cf45](https://github.com/jimhigson/head-over-heels-online/commit/941cf45f677b59f5b94a647a193c981b280238d5))
* improved teleporter effect for different spritesheet options ([#822](https://github.com/jimhigson/head-over-heels-online/issues/822)) ([ce7fdfb](https://github.com/jimhigson/head-over-heels-online/commit/ce7fdfb5bc440d88f94b2536e757c8b4aeed1b33))
* in uncolourised mode, game snaps strictly to pixel grid including during animation ([#944](https://github.com/jimhigson/head-over-heels-online/issues/944)) ([e72b84b](https://github.com/jimhigson/head-over-heels-online/commit/e72b84ba4c7361b3f9bfaa7ea6b511b2ab38f1d3))
* items on conveyors bob up and down ([#834](https://github.com/jimhigson/head-over-heels-online/issues/834)) ([8c108d9](https://github.com/jimhigson/head-over-heels-online/commit/8c108d961a748ca1300a181cbdb05defbde8a5c9))
* lamps, animated light beams and 45° reflecting mirrors ([#943](https://github.com/jimhigson/head-over-heels-online/issues/943)) ([139b897](https://github.com/jimhigson/head-over-heels-online/commit/139b897b8d69abfd778d2e489345b7a0d7b5ca9b))
* make filterable select dropdowns keyboard-operable when opened ([#920](https://github.com/jimhigson/head-over-heels-online/issues/920)) ([5da0bac](https://github.com/jimhigson/head-over-heels-online/commit/5da0bac9a6518375477391581744934f808744a7))
* new Head over Heels font, generated from existing bitmaps on the spritesheet ([#900](https://github.com/jimhigson/head-over-heels-online/issues/900)) ([75aec0a](https://github.com/jimhigson/head-over-heels-online/commit/75aec0a7df1ebb27c49d41019f3c64483a0a15f4))
* new sounds based off ay-rips ([#914](https://github.com/jimhigson/head-over-heels-online/issues/914)) ([c1818d3](https://github.com/jimhigson/head-over-heels-online/commit/c1818d36cb51ab3f83ef409a15d894aa21b04ef4))
* numbers in hud flash on change ([#865](https://github.com/jimhigson/head-over-heels-online/issues/865)) ([8150e57](https://github.com/jimhigson/head-over-heels-online/commit/8150e570da8681f4830878b30acde4f882c7f0ca))
* room entry tunes setting with always/sparse/never options, defaulting to sparse ([#905](https://github.com/jimhigson/head-over-heels-online/issues/905)) ([98336aa](https://github.com/jimhigson/head-over-heels-online/commit/98336aa29c664df61d74bda164f225120d2e98d7))
* show map and menu buttons on desktop after mouse move (like a media player) ([#855](https://github.com/jimhigson/head-over-heels-online/issues/855)) ([c271f97](https://github.com/jimhigson/head-over-heels-online/commit/c271f9791747e7457bacc6f295013946731bfadc))
* speccy skin now has a shadow ([#861](https://github.com/jimhigson/head-over-heels-online/issues/861)) ([86e3765](https://github.com/jimhigson/head-over-heels-online/commit/86e3765bb8a00ec66de1bf5b9efdd5d1bb50c877))
* switches/buttons/timers can disable or reverse conveyors direction ([#843](https://github.com/jimhigson/head-over-heels-online/issues/843)) ([5e12cca](https://github.com/jimhigson/head-over-heels-online/commit/5e12cca1e3bf19c5ad4b89259732d338cd48d551))
* throw up a dialog when the game needs updating (instead of just updating without warning) ([#871](https://github.com/jimhigson/head-over-heels-online/issues/871)) ([4ea8419](https://github.com/jimhigson/head-over-heels-online/commit/4ea8419ac60510180a185d9b2731ad4ba9ce1b20))
* use Toppy palette for on-screen buttons when Toppy skin is selected ([#856](https://github.com/jimhigson/head-over-heels-online/issues/856)) ([8056bbf](https://github.com/jimhigson/head-over-heels-online/commit/8056bbfa62be1268ed198984c3baca77a9fcbcb2))
* whole-item shadow tint for items fully beneath solid blocks ([#916](https://github.com/jimhigson/head-over-heels-online/issues/916)) ([fd49ae4](https://github.com/jimhigson/head-over-heels-online/commit/fd49ae4193e2ba1184ef6b6dc8cb7e0da5b581ff))
* whole-item shadow tint when covered by the union of overhanging blocks ([#919](https://github.com/jimhigson/head-over-heels-online/issues/919)) ([cc23017](https://github.com/jimhigson/head-over-heels-online/commit/cc23017d54f9a3eda7864d67754654a67c54b989))


### Bug Fixes

* add missing teleporter effect after respawning into a room via teleportation ([#837](https://github.com/jimhigson/head-over-heels-online/issues/837)) ([a034c3b](https://github.com/jimhigson/head-over-heels-online/commit/a034c3b14858c73c63c1102f63a95e1ce0499480))
* app-exit menu item only in the native app since pwas cannot reliably self-close; web builds no longer bundle any tauri api ([#931](https://github.com/jimhigson/head-over-heels-online/issues/931)) ([7f29371](https://github.com/jimhigson/head-over-heels-online/commit/7f293713a5e54ddd937d035ed153e56c9d742667))
* bug when loading doors facing the player not at 0 co-ord ([#849](https://github.com/jimhigson/head-over-heels-online/issues/849)) ([4a91d64](https://github.com/jimhigson/head-over-heels-online/commit/4a91d6450ef39df298b051227af934cc6ff0e0c5))
* bug where heels could sometimes jump off nothing while near doors ([#874](https://github.com/jimhigson/head-over-heels-online/issues/874)) ([0636cd2](https://github.com/jimhigson/head-over-heels-online/commit/0636cd21748120327e774150a4223e502b2aa3d5))
* bug where two items with the same id added and removed quickly could cause the renderers to be incorrectly reused ([#885](https://github.com/jimhigson/head-over-heels-online/issues/885)) ([9b09946](https://github.com/jimhigson/head-over-heels-online/commit/9b0994648c14ebe01a9fe0d4a5fa7e821aedc1e9))
* deterministic ordering of unions in built files ([#924](https://github.com/jimhigson/head-over-heels-online/issues/924)) ([6591f2a](https://github.com/jimhigson/head-over-heels-online/commit/6591f2af6e457d1731a198a9f1c16131d806f52e))
* emitters don't create items inside other items, which would cause the engine to go crazy sometimes ([#876](https://github.com/jimhigson/head-over-heels-online/issues/876)) ([d14a4f1](https://github.com/jimhigson/head-over-heels-online/commit/d14a4f182b3f4007e7521b3c906314526a486c13))
* falling from a room to a room with multiple sub-rooms placed the player in the wrong position ([#945](https://github.com/jimhigson/head-over-heels-online/issues/945)) ([d2189b1](https://github.com/jimhigson/head-over-heels-online/commit/d2189b1b8d82784407f1bd92efed980733ef1303))
* heels uses correct jumping sprites with Toppy spritesheet ([#832](https://github.com/jimhigson/head-over-heels-online/issues/832)) ([99a4fd2](https://github.com/jimhigson/head-over-heels-online/commit/99a4fd2c14547185e1f2d04d6fe347b64b479907))
* infinite doughtnuts button renders correctly on mobile ([#857](https://github.com/jimhigson/head-over-heels-online/issues/857)) ([0972e6a](https://github.com/jimhigson/head-over-heels-online/commit/0972e6a0d63d97323c81ff3738566c34e19b2ed1))
* on-screen jump, fire and carry buttons respond to touch input ([#917](https://github.com/jimhigson/head-over-heels-online/issues/917)) ([24d4611](https://github.com/jimhigson/head-over-heels-online/commit/24d4611dc590d981d3bf5a921e5a300fc5e64dfc))
* rebuild baked spritesheets, room and hud after WebGL context restore so shadows and HUD numbers no longer vanish ([#930](https://github.com/jimhigson/head-over-heels-online/issues/930)) ([b81d808](https://github.com/jimhigson/head-over-heels-online/commit/b81d80832769ef516e6a224b3895ee141a39038b))
* shorten update-required dialog so its text doesn't overflow on mobile ([#918](https://github.com/jimhigson/head-over-heels-online/issues/918)) ([c32443b](https://github.com/jimhigson/head-over-heels-online/commit/c32443b52aa8a63e51b80b5bb8b3b7a59061b5ce))
* spectrum shadows have hard alpha ([#870](https://github.com/jimhigson/head-over-heels-online/issues/870)) ([c66d7e6](https://github.com/jimhigson/head-over-heels-online/commit/c66d7e65c86dfd0ea50723b40c4d811a09528fa2))
* spritesheet image overrides supports webp and png ([#895](https://github.com/jimhigson/head-over-heels-online/issues/895)) ([f08da6e](https://github.com/jimhigson/head-over-heels-online/commit/f08da6e7f31a3d9b1b3c6a7cba5078a7acba4f91))
* tauri stays fullscreen when escape is pressed (macOS) ([#875](https://github.com/jimhigson/head-over-heels-online/issues/875)) ([4ad1299](https://github.com/jimhigson/head-over-heels-online/commit/4ad12992d34a89672ce8307479872443fe0d7b70))
* text and shadows missing on first load by not clipping off-screen filters to the viewport ([#897](https://github.com/jimhigson/head-over-heels-online/issues/897)) ([7b01780](https://github.com/jimhigson/head-over-heels-online/commit/7b017801903f6fadb23ab7794d15c889f6415d40))
* using intra-room teleport, then losing a life, takes back to true room entry, not the teleport site ([#835](https://github.com/jimhigson/head-over-heels-online/issues/835)) ([ec43eff](https://github.com/jimhigson/head-over-heels-online/commit/ec43efff7cb7d37a50cfa5f75b793407f1d0834c))


### Room Changes

* blacktooth 17 (triple room) has dormant (non-deadly) volcanos where player first enters the room, not normal blocks ([#858](https://github.com/jimhigson/head-over-heels-online/issues/858)) ([5740973](https://github.com/jimhigson/head-over-heels-online/commit/5740973da67a7e642e1ac93cabd6634d63ed0de9))
* blacktooth 4 monsters now appear spontaneously via an emitter ([#863](https://github.com/jimhigson/head-over-heels-online/issues/863)) ([9845aad](https://github.com/jimhigson/head-over-heels-online/commit/9845aad47cbac2c40f0686c2260b80a9ba2e849d))


### Sprite Changes

* narrow font space to 0.75 block and add em space, matching BitmapText word spacing ([#912](https://github.com/jimhigson/head-over-heels-online/issues/912)) ([d35ed86](https://github.com/jimhigson/head-over-heels-online/commit/d35ed864d9a19538c0565fd8257d5d460b0325a5))
* updated sprite for dormant volcanos ([#872](https://github.com/jimhigson/head-over-heels-online/issues/872)) ([28ad047](https://github.com/jimhigson/head-over-heels-online/commit/28ad0472b1d415f8d9c38912eab64659981c9ff9))
* updated toppy sprites 27th Aug ([#825](https://github.com/jimhigson/head-over-heels-online/issues/825)) ([055aed8](https://github.com/jimhigson/head-over-heels-online/commit/055aed81308b4f1a66017e16f86de0af9cb0960f))
* updated toppy spritesheet 25/05/2026 ([#893](https://github.com/jimhigson/head-over-heels-online/issues/893)) ([5b20be6](https://github.com/jimhigson/head-over-heels-online/commit/5b20be6fb78fd2fa36a88e34df666cad4a5b6890))
* updated toppy spritesheet 28/05/2026 ([#896](https://github.com/jimhigson/head-over-heels-online/issues/896)) ([666ad84](https://github.com/jimhigson/head-over-heels-online/commit/666ad84470cb80aab18035555976e2a674e382f0))


### Native App

* Native app no longer loads service-worker from vite-pwa ([#873](https://github.com/jimhigson/head-over-heels-online/issues/873)) ([01a960d](https://github.com/jimhigson/head-over-heels-online/commit/01a960d99990fb13de7110392f1957713373a3df))


### Level Editor

* add visualisation of sub-rooms ([#881](https://github.com/jimhigson/head-over-heels-online/issues/881)) ([069ff24](https://github.com/jimhigson/head-over-heels-online/commit/069ff2420cdcb25433698afa50ebfaa5213ead93))
* allow opening the original campaign when the database is unreachable ([#936](https://github.com/jimhigson/head-over-heels-online/issues/936)) ([f4fa402](https://github.com/jimhigson/head-over-heels-online/commit/f4fa402167d6fa5b0c5c9d291b1eb8210eefb350))
* can select multiple rooms, and also merge them from the map ([#892](https://github.com/jimhigson/head-over-heels-online/issues/892)) ([74705b2](https://github.com/jimhigson/head-over-heels-online/commit/74705b2cf49bd52c823c9e134e86c2a273f88121))
* cmd-k dialog persists typing when closed ([#907](https://github.com/jimhigson/head-over-heels-online/issues/907)) ([118f220](https://github.com/jimhigson/head-over-heels-online/commit/118f220fa1c8dc4830d5462092e3376974f87ffd))
* draw non-contiguous room relationship lines under the map rooms ([#932](https://github.com/jimhigson/head-over-heels-online/issues/932)) ([859272e](https://github.com/jimhigson/head-over-heels-online/commit/859272ebd074d41be70114113e947e622d80d573))
* fix bug where consolidation of toasters would sometimes delete some of them ([#921](https://github.com/jimhigson/head-over-heels-online/issues/921)) ([96b4543](https://github.com/jimhigson/head-over-heels-online/commit/96b454332099a293ba8f6320abef0f412efd4d3c))
* fix bug where joining rooms vertically would sometimes crash the editor ([#923](https://github.com/jimhigson/head-over-heels-online/issues/923)) ([b4dfd2b](https://github.com/jimhigson/head-over-heels-online/commit/b4dfd2be058ad99f539c2d2ea0a9bd1d2675a3d2))
* fix bugs where doors would sometimes be put in the wrong place when joining rooms ([#888](https://github.com/jimhigson/head-over-heels-online/issues/888)) ([90211fb](https://github.com/jimhigson/head-over-heels-online/commit/90211fb40a841b9de5189812de200558173be7f5))
* fix crash when deleting a room ([#842](https://github.com/jimhigson/head-over-heels-online/issues/842)) ([2b77b12](https://github.com/jimhigson/head-over-heels-online/commit/2b77b12a2808ea98c20f2b7258986691c7c3e076))
* improved debug tools for showing bounding boxes ([#850](https://github.com/jimhigson/head-over-heels-online/issues/850)) ([04ddb00](https://github.com/jimhigson/head-over-heels-online/commit/04ddb00862ecf42b45bb00d712a3bbb9c449946e))
* in-map room adding, linking, and splicing ([#879](https://github.com/jimhigson/head-over-heels-online/issues/879)) ([cbe6623](https://github.com/jimhigson/head-over-heels-online/commit/cbe6623d0cfaacb867223adad72bdb2691782764))
* more efficient edit rendering of game preview ([#887](https://github.com/jimhigson/head-over-heels-online/issues/887)) ([9f10642](https://github.com/jimhigson/head-over-heels-online/commit/9f10642687ed973b46b4e4b43b8571bb6cb6b598))
* more intuitive and robust room deletion ([#889](https://github.com/jimhigson/head-over-heels-online/issues/889)) ([945db82](https://github.com/jimhigson/head-over-heels-online/commit/945db82ee30b88dbb78c78c226c001ce615ea9fc))
* performance mark includes font ([#938](https://github.com/jimhigson/head-over-heels-online/issues/938)) ([10647f9](https://github.com/jimhigson/head-over-heels-online/commit/10647f9fc00aad11546817037ee36e936d4872d9))
* persist most state over page reloads ([#854](https://github.com/jimhigson/head-over-heels-online/issues/854)) ([1a260ad](https://github.com/jimhigson/head-over-heels-online/commit/1a260ad4b9d29ce3d1e9bcc00ba617af3eeecb24))
* right-click context menu with explode, coalesce, duplicate and delete ([#922](https://github.com/jimhigson/head-over-heels-online/issues/922)) ([c887617](https://github.com/jimhigson/head-over-heels-online/commit/c887617f84e3d99b03a26af85874e1863ebfa178))
* show previews of rooms in map tooltips ([#904](https://github.com/jimhigson/head-over-heels-online/issues/904)) ([4f307b2](https://github.com/jimhigson/head-over-heels-online/commit/4f307b2e4d34661d3a6197b6bb5218f5ccb51987))
* show teleporter links as arrows on the map ([#903](https://github.com/jimhigson/head-over-heels-online/issues/903)) ([e9e3f61](https://github.com/jimhigson/head-over-heels-online/commit/e9e3f61a56479fff69eef602e0d702b5731ba068))
* undo multiple steps with descriptions and previews ([#883](https://github.com/jimhigson/head-over-heels-online/issues/883)) ([4e788f8](https://github.com/jimhigson/head-over-heels-online/commit/4e788f8e5c4652b602c397be2bfeddcdeac85ede))
* undo state is per-room ([#886](https://github.com/jimhigson/head-over-heels-online/issues/886)) ([61342cf](https://github.com/jimhigson/head-over-heels-online/commit/61342cfb9d3765b91fb5dc381a571b4652b94299))


### Miscellaneous

* add BitmapText specimen alongside webfont on sprites page ([#911](https://github.com/jimhigson/head-over-heels-online/issues/911)) ([e99ac57](https://github.com/jimhigson/head-over-heels-online/commit/e99ac57ed072e2fb28980315f542e39771484384))
* even stricter import linting ([#894](https://github.com/jimhigson/head-over-heels-online/issues/894)) ([296b7d0](https://github.com/jimhigson/head-over-heels-online/commit/296b7d0ba7023f329aa1fd741b81c8a759fdc0cd))
* extract task-specific CLAUDE.md sections into skills ([#877](https://github.com/jimhigson/head-over-heels-online/issues/877)) ([303b166](https://github.com/jimhigson/head-over-heels-online/commit/303b1663797c7dcfbee7ffeb99b5c7f065f35d99))
* include all assets in the reported game size ([#915](https://github.com/jimhigson/head-over-heels-online/issues/915)) ([e8de806](https://github.com/jimhigson/head-over-heels-online/commit/e8de80617f95978c208b85f8ebc997ef0ad1f781))
* make gen:rooms lint its output so generated rooms match the commit hook ([#940](https://github.com/jimhigson/head-over-heels-online/issues/940)) ([452ecab](https://github.com/jimhigson/head-over-heels-online/commit/452ecabe88d61a37d593b8db966934be3646d876))
* migrate from eslint to oxlint ([#908](https://github.com/jimhigson/head-over-heels-online/issues/908)) ([7b1f26a](https://github.com/jimhigson/head-over-heels-online/commit/7b1f26ac12122f0ca0a13c355890799b5bfb45cd))
* migrate to pnpm 11 ([#909](https://github.com/jimhigson/head-over-heels-online/issues/909)) ([7311588](https://github.com/jimhigson/head-over-heels-online/commit/73115889a55a1f0130dc7a997ba7a477ee064d44))
* remove unused code, exports, and dependencies identified by knip ([#869](https://github.com/jimhigson/head-over-heels-online/issues/869)) ([f82a417](https://github.com/jimhigson/head-over-heels-online/commit/f82a4171a649a05ea57bfc680e03dbdd62b1b291))
* update @blockstacking/jims-shaders to latest publish ([#929](https://github.com/jimhigson/head-over-heels-online/issues/929)) ([f595ec3](https://github.com/jimhigson/head-over-heels-online/commit/f595ec377863c711a169f07c07308bc578e1dde0))
* upgrade immer to 11 ([#884](https://github.com/jimhigson/head-over-heels-online/issues/884)) ([8726bf6](https://github.com/jimhigson/head-over-heels-online/commit/8726bf6be6f0b749af607a5db91961bc5d8803c8))
* upgrade type-fest to v5 ([#910](https://github.com/jimhigson/head-over-heels-online/issues/910)) ([00b25d5](https://github.com/jimhigson/head-over-heels-online/commit/00b25d561394e27db03da01c400e808f932507a6))
* vs code configured to use tsgo for ts language features ([#890](https://github.com/jimhigson/head-over-heels-online/issues/890)) ([95a790e](https://github.com/jimhigson/head-over-heels-online/commit/95a790ef439ae0eb91c1c5b1f6390139832d23f4))

## [22.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v21.0.0...v22.0.0) (2026-04-23)


### Features

* auto-converted room items get shorter names ([#818](https://github.com/jimhigson/head-over-heels-online/issues/818)) ([e60c6d6](https://github.com/jimhigson/head-over-heels-online/commit/e60c6d6ccd8fc0100f01f59b734206e3d3d15596))
* conveyors can have variable speeds ([#792](https://github.com/jimhigson/head-over-heels-online/issues/792)) ([9867a52](https://github.com/jimhigson/head-over-heels-online/commit/9867a52ff0e61b57a8282627af702d8dae4de905))
* do not show original-game-accurate overlays on the edge of floors when using Toppy spritesheet ([#819](https://github.com/jimhigson/head-over-heels-online/issues/819)) ([2849b8e](https://github.com/jimhigson/head-over-heels-online/commit/2849b8e0fd75de74fb252bd83749426f9b399dc7))
* door sound effects ([#807](https://github.com/jimhigson/head-over-heels-online/issues/807)) ([936d298](https://github.com/jimhigson/head-over-heels-online/commit/936d2987ac681fa6f2ed0630fe0c77cb660af9c0))
* emitters can have an in-room-at-once maximum created item count, which allows creation of pickup makers that wont create a new one until the last one is collected ([#791](https://github.com/jimhigson/head-over-heels-online/issues/791)) ([f1eaf71](https://github.com/jimhigson/head-over-heels-online/commit/f1eaf71a2bf21655b0beb0abd41dcc99b3d1bd51))
* Head doesn't play walking animation while in symbiosis ([#803](https://github.com/jimhigson/head-over-heels-online/issues/803)) ([8a8b268](https://github.com/jimhigson/head-over-heels-online/commit/8a8b268a9191ab70d6c36ff5d450bd2ef7750f4b))
* more sound fx in-game and in menus - switching character, monster (de)activating, doughnuts hitting, elephants, monkeys, buttons on/off, crowns sparkling ([#804](https://github.com/jimhigson/head-over-heels-online/issues/804)) ([906b988](https://github.com/jimhigson/head-over-heels-online/commit/906b9880f7744611346b3aa455c5129bbcaff212))
* new spritesheet by Toppy ([#776](https://github.com/jimhigson/head-over-heels-online/issues/776)) ([550d9fb](https://github.com/jimhigson/head-over-heels-online/commit/550d9fbe8f5b264f8fbde81031eef4978b48e4a0))
* palette tweaks ([#811](https://github.com/jimhigson/head-over-heels-online/issues/811)) ([5ece881](https://github.com/jimhigson/head-over-heels-online/commit/5ece881e7e8f78ee524cc78ad347a22767ca6cae))
* sound effect in menus ([#805](https://github.com/jimhigson/head-over-heels-online/issues/805)) ([49eae5a](https://github.com/jimhigson/head-over-heels-online/commit/49eae5af65e22952eb8f0dd712401e6adcc5d3f3))
* use toppy palette in dialogs ([#814](https://github.com/jimhigson/head-over-heels-online/issues/814)) ([7e2f281](https://github.com/jimhigson/head-over-heels-online/commit/7e2f28152f41d95fadc98fed8f7cf19107853e1a))


### Bug Fixes

* all monster types can be rendered as deactivated ([#789](https://github.com/jimhigson/head-over-heels-online/issues/789)) ([dda6a92](https://github.com/jimhigson/head-over-heels-online/commit/dda6a92196d3414ac5bb099c7f3872f1d363451e))
* bug when pushing character through a door with ?cheats=1 enabled ([#813](https://github.com/jimhigson/head-over-heels-online/issues/813)) ([d2e3e92](https://github.com/jimhigson/head-over-heels-online/commit/d2e3e92bfa9b295087c59bcabec74cded5b43ff1))
* fanfare not playing on game start ([#806](https://github.com/jimhigson/head-over-heels-online/issues/806)) ([4ed4c4a](https://github.com/jimhigson/head-over-heels-online/commit/4ed4c4a505a7806e81a5ec833644002ba4ef12da))
* let big rooms be positioned relative to each other on the map ([#797](https://github.com/jimhigson/head-over-heels-online/issues/797)) ([e5c523c](https://github.com/jimhigson/head-over-heels-online/commit/e5c523c1ab90edadc23ee1d2c072f60b4f29906e))
* pickups that slide on top of player are collected ([#790](https://github.com/jimhigson/head-over-heels-online/issues/790)) ([742ca50](https://github.com/jimhigson/head-over-heels-online/commit/742ca50784be2b407a7e4744a7bc2b27be722dac))
* portable teleporters get the same standard sound effects as other movable items (falling, scraping, etc) ([#778](https://github.com/jimhigson/head-over-heels-online/issues/778)) ([a75559e](https://github.com/jimhigson/head-over-heels-online/commit/a75559e2af8d5c38db98dd169ccb4c0c2dbef593))
* pressing a switch does not cause player to slide around the switch ([#796](https://github.com/jimhigson/head-over-heels-online/issues/796)) ([5ef619c](https://github.com/jimhigson/head-over-heels-online/commit/5ef619c53d5126e128601a8c2f3df25e2809ed1a))
* sorting items for rendering logging too much and slowing down the engine ([#795](https://github.com/jimhigson/head-over-heels-online/issues/795)) ([d2f096b](https://github.com/jimhigson/head-over-heels-online/commit/d2f096b599221aab6afbff10331b340dd4863f36))


### Room Changes

* final room has slower firing salute to palyer ([#799](https://github.com/jimhigson/head-over-heels-online/issues/799)) ([6d184a7](https://github.com/jimhigson/head-over-heels-online/commit/6d184a7a840ea0f719c37569ef053f7604457d64))
* minor changes in two original campaign penitentiary rooms ([#782](https://github.com/jimhigson/head-over-heels-online/issues/782)) ([aa17048](https://github.com/jimhigson/head-over-heels-online/commit/aa1704825f3b4f8f2cda7d8190c8aab45c66ea2a))
* moonbase16 avoids a sudden death on entering the room because enemy starts close to the player ([#780](https://github.com/jimhigson/head-over-heels-online/issues/780)) ([6295d89](https://github.com/jimhigson/head-over-heels-online/commit/6295d89368b3f4baeca510ee726f0e4fb761a3f7))
* safari21 does not have an instadeath on entry if entering at the edge of the door ([#800](https://github.com/jimhigson/head-over-heels-online/issues/800)) ([6af1dbf](https://github.com/jimhigson/head-over-heels-online/commit/6af1dbf7a2f5538640b99327787f2b119691098a))


### Editor Changes

* cmd-k command palette ([#775](https://github.com/jimhigson/head-over-heels-online/issues/775)) ([13bcaab](https://github.com/jimhigson/head-over-heels-online/commit/13bcaaba49d745175a7a0c0a748315655966be13))
* drop down menu on room back/forward buttons ([#794](https://github.com/jimhigson/head-over-heels-online/issues/794)) ([b119fbd](https://github.com/jimhigson/head-over-heels-online/commit/b119fbd4755cd9d45751dcd0c20c3f623930c4db))
* fix race condition in loading monaco editor ([#783](https://github.com/jimhigson/head-over-heels-online/issues/783)) ([fa2ea77](https://github.com/jimhigson/head-over-heels-online/commit/fa2ea7711c130e880988b6400930267044b07b78))
* only package monaco workers that we need ([#777](https://github.com/jimhigson/head-over-heels-online/issues/777)) ([c553c17](https://github.com/jimhigson/head-over-heels-online/commit/c553c173d9de952a3cae4e82f46996b9f2656604))
* refactor json schema for room json in editor to be ~70% smaller by reducing duplication ([#770](https://github.com/jimhigson/head-over-heels-online/issues/770)) ([023a950](https://github.com/jimhigson/head-over-heels-online/commit/023a9508e8023e47b53023153c81fdb19ebb4b50))


### Miscellaneous

* add tsgo as an alternative to tsc ([#786](https://github.com/jimhigson/head-over-heels-online/issues/786)) ([af95d65](https://github.com/jimhigson/head-over-heels-online/commit/af95d65c8a7ea7bdcd72ea25352ad2841985bdd2))
* augment IterableIterator type with new helper methods, drop iter-tools helper library ([#787](https://github.com/jimhigson/head-over-heels-online/issues/787)) ([856153d](https://github.com/jimhigson/head-over-heels-online/commit/856153d22d46a909377736cfad8bf5fea8676b90))
* upgraded to typescript v6 ([#781](https://github.com/jimhigson/head-over-heels-online/issues/781)) ([75dcbb9](https://github.com/jimhigson/head-over-heels-online/commit/75dcbb9f2f1bc22128f0d441d4706af56e61219b))

## [21.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v20.0.0...v21.0.0) (2026-03-15)


### Features

* editor-created campaigns can load from cache if previously loaded and browser is offline ([#756](https://github.com/jimhigson/head-over-heels-online/issues/756)) ([65e97f7](https://github.com/jimhigson/head-over-heels-online/commit/65e97f7411167524e7abbb26a84ba55c43d4392f))
* improve scroll position on mobile ([#755](https://github.com/jimhigson/head-over-heels-online/issues/755)) ([a86c758](https://github.com/jimhigson/head-over-heels-online/commit/a86c75851a5b91640acb3001e752d03eb7bbf66d))
* portable teleporters ([#758](https://github.com/jimhigson/head-over-heels-online/issues/758)) ([27a7a10](https://github.com/jimhigson/head-over-heels-online/commit/27a7a10ceaa0d90e0d5ec96902e1ba900327afb3))
* simpler room json format for teleporters - no longer has to give position in destination room ([#757](https://github.com/jimhigson/head-over-heels-online/issues/757)) ([338a8f9](https://github.com/jimhigson/head-over-heels-online/commit/338a8f9c58ab5979f3d6d966fa47c1470d5a3690))
* teleportation now works within a single room (teleporting from one part of a room to another part of the same room) ([#759](https://github.com/jimhigson/head-over-heels-online/issues/759)) ([49d420e](https://github.com/jimhigson/head-over-heels-online/commit/49d420ec74ab846aafb74e0a68f572725be6b122))
* tweak jumping to make it easier to climb Head's ladders by allowing holding jump while constrained by the rung above for as long as the player likes (was previously 1/12s or ~82ms) ([#761](https://github.com/jimhigson/head-over-heels-online/issues/761)) ([e848201](https://github.com/jimhigson/head-over-heels-online/commit/e848201cc69d38992326b32cbae3f9ae1fabd766))


### Bug Fixes

* a bug where player could levitate along a ceiling ([#768](https://github.com/jimhigson/head-over-heels-online/issues/768)) ([39e1711](https://github.com/jimhigson/head-over-heels-online/commit/39e171195d643fb993bb135b65ee72de2097856e))
* character no longer falls forever if they go out of bounds ([#762](https://github.com/jimhigson/head-over-heels-online/issues/762)) ([c763428](https://github.com/jimhigson/head-over-heels-online/commit/c763428ad956aa4cf4fc28fab7cd26b6f1d5fb55))
* failed teleporting no longer crashes the game ([#769](https://github.com/jimhigson/head-over-heels-online/issues/769)) ([603a571](https://github.com/jimhigson/head-over-heels-online/commit/603a57149e559ec7ee8c76cb1ade46514f34a964))


### Room Changes

* blacktooth37 has a longer platform to jump onto after deactivating the monsters ([#765](https://github.com/jimhigson/head-over-heels-online/issues/765)) ([daa9142](https://github.com/jimhigson/head-over-heels-online/commit/daa914207728c1973146daf96a59b4b30a3a8767))


### Sprite Changes

* some sprites a bit rounder ([#766](https://github.com/jimhigson/head-over-heels-online/issues/766)) ([f6d9f71](https://github.com/jimhigson/head-over-heels-online/commit/f6d9f713c5b8f9eef2285561633262aedeb5b54e))


### Editor Changes

* show name of room on map as a tooltip when hovering over the room (also in game with cheats turned on) ([#763](https://github.com/jimhigson/head-over-heels-online/issues/763)) ([ca603f0](https://github.com/jimhigson/head-over-heels-online/commit/ca603f0db24ba2d4223e155987ab57f6162ff8e0))

## [20.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v19.0.0...v20.0.0) (2026-03-08)


### Bug Fixes

* Head sometimes keeps eyes cloesd after changing room ([#752](https://github.com/jimhigson/head-over-heels-online/issues/752)) ([0bb932f](https://github.com/jimhigson/head-over-heels-online/commit/0bb932fc725d26b835dffbe35c3a1c78b07318fd))


### Room Changes

* make bookworld27 a little nicer looking ([#753](https://github.com/jimhigson/head-over-heels-online/issues/753)) ([e3c63b4](https://github.com/jimhigson/head-over-heels-online/commit/e3c63b487111e971157751bdaf66bd498484808b))

## [19.0.0](https://github.com/jimhigson/head-over-heels-online/compare/v18.0.0...v19.0.0) (2026-03-06)


### Features

* charles robots can be deactivated, and render grey while they have the deactivated state ([#745](https://github.com/jimhigson/head-over-heels-online/issues/745)) ([088867b](https://github.com/jimhigson/head-over-heels-online/commit/088867bef326237004396e1dc32fe77dc8ff4367))
* easier to slide out of doorways ([#735](https://github.com/jimhigson/head-over-heels-online/issues/735)) ([6b3f1f7](https://github.com/jimhigson/head-over-heels-online/commit/6b3f1f713ef5b1443c6aa59919c10ca9a84e98c0))
* first beta release of native builds ([#563](https://github.com/jimhigson/head-over-heels-online/issues/563)) ([e1026dd](https://github.com/jimhigson/head-over-heels-online/commit/e1026dddde13d0e2c8daf52bb1705d7862209ced))
* going into symbiosis now moved heads and heels to their midpoint horizontally, and faces in the direction the previous character was facing ([#741](https://github.com/jimhigson/head-over-heels-online/issues/741)) ([f2724e6](https://github.com/jimhigson/head-over-heels-online/commit/f2724e6bcf64cdd6f3f681777e20f003d65e47a9))
* head closes eyes if stood on by heels or another item ([#747](https://github.com/jimhigson/head-over-heels-online/issues/747)) ([8169351](https://github.com/jimhigson/head-over-heels-online/commit/81693515631ac2e5392c0a3948f6b21ca4ced376))
* Heels can carry Head's pickups (doughnuts, hooter, fast steps etc) ([#728](https://github.com/jimhigson/head-over-heels-online/issues/728)) ([0b07627](https://github.com/jimhigson/head-over-heels-online/commit/0b07627547f78dee1a5a106a3fa13d7719fdcd14))
* improved positioning of room rendering on screen ([#749](https://github.com/jimhigson/head-over-heels-online/issues/749)) ([6638c90](https://github.com/jimhigson/head-over-heels-online/commit/6638c90b29e1169bda14756c912b0386c6df8f38))
* map current room highlighted in both game and editor ([#744](https://github.com/jimhigson/head-over-heels-online/issues/744)) ([dd540c3](https://github.com/jimhigson/head-over-heels-online/commit/dd540c365b348ebab1284368da5ec6bd2f00f902))
* moonbase rooms have bluer moonscape outside ([#725](https://github.com/jimhigson/head-over-heels-online/issues/725)) ([597ed89](https://github.com/jimhigson/head-over-heels-online/commit/597ed89974c6fcb3c360da3a84e297f7746c22a3))
* reorganised on-screen hud on mobile ([6638c90](https://github.com/jimhigson/head-over-heels-online/commit/6638c90b29e1169bda14756c912b0386c6df8f38))
* scrolls in-game improved appearance ([#742](https://github.com/jimhigson/head-over-heels-online/issues/742)) ([8a84109](https://github.com/jimhigson/head-over-heels-online/commit/8a8410965948554b59abf496452c09ed2bfe366d))
* show simple version numbers (ie "v18") instead of semver (like "18.0.0") in the game ([#718](https://github.com/jimhigson/head-over-heels-online/issues/718)) ([bdd91b5](https://github.com/jimhigson/head-over-heels-online/commit/bdd91b56e04ec8bc6dd35d1c1585b2348eef5119))


### Bug Fixes

* fix rendering order bug where players and other items would sometimes incorrectly be rendered behind scenery items ([#748](https://github.com/jimhigson/head-over-heels-online/issues/748)) ([11e3d79](https://github.com/jimhigson/head-over-heels-online/commit/11e3d7920e3fd64ece83964e55a588d354eb354a))
* improvee behind/in-front detection of items where items are adjacent for rare failure case where items would flicker in front/behind each other during gameplay ([#751](https://github.com/jimhigson/head-over-heels-online/issues/751)) ([2b191d3](https://github.com/jimhigson/head-over-heels-online/commit/2b191d34a4b9f3fdefdbe3d22fcfca76d0abd479))
* restore upscaling by integer amounts only - non-integer upscale was causing render artefacts ([#738](https://github.com/jimhigson/head-over-heels-online/issues/738)) ([b4fb1c1](https://github.com/jimhigson/head-over-heels-online/commit/b4fb1c1e1befc509c9fac32f179ecf5af0bc0782))
* scraping sound no longer plays when player quickly changes direction or rides on a conveyor ([#730](https://github.com/jimhigson/head-over-heels-online/issues/730)) ([fb1e937](https://github.com/jimhigson/head-over-heels-online/commit/fb1e9373cfa88aab3b48c405ff06ebce850f4859))
* scraping sound no longer plays when player quickly changes direction or rides on a conveyor ([#731](https://github.com/jimhigson/head-over-heels-online/issues/731)) ([6d960ff](https://github.com/jimhigson/head-over-heels-online/commit/6d960ff39580337a5b0e9c8040e1bd25b04ae515))


### Room Changes

* blacktooth68 and blacktooth85 non-impactful update to make rooms easier to read ([#743](https://github.com/jimhigson/head-over-heels-online/issues/743)) ([7ba64f2](https://github.com/jimhigson/head-over-heels-online/commit/7ba64f20efa43dc77a86d1290852a71d76e9452a))
* make moonbase12 less visually confusing ([#727](https://github.com/jimhigson/head-over-heels-online/issues/727)) ([65650a2](https://github.com/jimhigson/head-over-heels-online/commit/65650a2b2737a06b4683b178238d9c4b615836ea))
* moonbase 30 made more interesting with some turtles ([#733](https://github.com/jimhigson/head-over-heels-online/issues/733)) ([70e4260](https://github.com/jimhigson/head-over-heels-online/commit/70e42601d7c5cf5a310168f213acd97fedc7b77c))
* penitentiary 3 made a bit easier since in the remake Head while gliding moves slower than the moving platforms, so giving a small head start makes it harder to miss the platform ([#732](https://github.com/jimhigson/head-over-heels-online/issues/732)) ([98c3cf4](https://github.com/jimhigson/head-over-heels-online/commit/98c3cf44d2a89f103cbe0e5e44c343eb4298cc35))


### Sprite Changes

* cowboys in bookworld wearing blue jeans (bookworld wsa looking too brown overall) ([c27c9ed](https://github.com/jimhigson/head-over-heels-online/commit/c27c9ed3cfbe2828c7edcb43a4991e7b02478b37))
* dark blacktooth room wall recolourise ([#750](https://github.com/jimhigson/head-over-heels-online/issues/750)) ([6439ec9](https://github.com/jimhigson/head-over-heels-online/commit/6439ec9c0b53a58fa210dcf5f37afed4a191f72a))
* moonbase doors get a more consistent colourise in dim rooms ([#729](https://github.com/jimhigson/head-over-heels-online/issues/729)) ([125c7e9](https://github.com/jimhigson/head-over-heels-online/commit/125c7e96d3432dd3d284d826af57b92b71f75415))
* moonbase doors have specific door 'legs' sprites, not the generic stone towers ([c27c9ed](https://github.com/jimhigson/head-over-heels-online/commit/c27c9ed3cfbe2828c7edcb43a4991e7b02478b37))
* moonbase walls next to doors end nicely to let the door show through, instead of showing moonscape where the door should be ([c27c9ed](https://github.com/jimhigson/head-over-heels-online/commit/c27c9ed3cfbe2828c7edcb43a4991e7b02478b37))
* new, moonbase-specific sprite for towers since stone towers looked out of place here ([c27c9ed](https://github.com/jimhigson/head-over-heels-online/commit/c27c9ed3cfbe2828c7edcb43a4991e7b02478b37))


### Editor Changes

* crash on entering playtest mode from editor ([#734](https://github.com/jimhigson/head-over-heels-online/issues/734)) ([b4b9db4](https://github.com/jimhigson/head-over-heels-online/commit/b4b9db469d3e848c9a5c37a12ed633601bafa942))

## [1.18.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.17.1...v1.18.0) (2026-02-18)


### Features

* default landing sound used for all items that land on any surface ([#711](https://github.com/jimhigson/head-over-heels-online/issues/711)) ([40e8db4](https://github.com/jimhigson/head-over-heels-online/commit/40e8db4160285b398842e95bc56dbce3103cb62f))
* games upscale can be fractional sometimes to more precisely match the size of the screen it is played on ([#709](https://github.com/jimhigson/head-over-heels-online/issues/709)) ([961787c](https://github.com/jimhigson/head-over-heels-online/commit/961787c7a2a690b10af3d7cf8adb92418291c3a0))
* more colours on loading bars in border ([#712](https://github.com/jimhigson/head-over-heels-online/issues/712)) ([ac4c085](https://github.com/jimhigson/head-over-heels-online/commit/ac4c085f8f7d7873d6fda0af9ebca5deabd31583))
* more sounds for generic items: falling, scraping ([#701](https://github.com/jimhigson/head-over-heels-online/issues/701)) ([cc1b6a2](https://github.com/jimhigson/head-over-heels-online/commit/cc1b6a2c690cde1574650bb8ee18333e311b69d7))
* pixel grid snapping applies in xy plane while an item falls purely vertically ([#697](https://github.com/jimhigson/head-over-heels-online/issues/697)) ([5cca663](https://github.com/jimhigson/head-over-heels-online/commit/5cca663f67e56c361011b51d3cc20748583c8beb))
* post to discord when a release happens ([#716](https://github.com/jimhigson/head-over-heels-online/issues/716)) ([3832cf2](https://github.com/jimhigson/head-over-heels-online/commit/3832cf28c5bc0ebcf5beb1b5d55039a1c62d97d4))
* room entry sounds (disabled by default) ([#706](https://github.com/jimhigson/head-over-heels-online/issues/706)) ([0b9b2d2](https://github.com/jimhigson/head-over-heels-online/commit/0b9b2d26ddcfb87d4934b56c9d34fee2893a20f4))
* scenery players in finalRoom get shadowmasks too, same as real players ([#698](https://github.com/jimhigson/head-over-heels-online/issues/698)) ([39f0a5f](https://github.com/jimhigson/head-over-heels-online/commit/39f0a5f5ad59d5ea0fc8cea6288d33b594cd8d5e))
* show latest version indicator on home screen ([#705](https://github.com/jimhigson/head-over-heels-online/issues/705)) ([85f4200](https://github.com/jimhigson/head-over-heels-online/commit/85f420061d61abd2973cd5976b5be6fbac4bb816))
* slightly more realistic spectrum-style loading bars ([#707](https://github.com/jimhigson/head-over-heels-online/issues/707)) ([968748d](https://github.com/jimhigson/head-over-heels-online/commit/968748dc45cf05ce1bfe2ef066196a0f1cf455dd))
* when cheats are on, clicking/tapping on a room on the map jumps the current character there ([#715](https://github.com/jimhigson/head-over-heels-online/issues/715)) ([80aaecc](https://github.com/jimhigson/head-over-heels-online/commit/80aaeccbc9417043925d262e138c34c3819cf6b4))


### Bug Fixes

* head facing sideways using standard 24x24 pixel sprites ([#694](https://github.com/jimhigson/head-over-heels-online/issues/694)) ([724ccb4](https://github.com/jimhigson/head-over-heels-online/commit/724ccb4c5b164921d4a813512eac4d7e94811ac0))
* phone wrong orientation playable ([#714](https://github.com/jimhigson/head-over-heels-online/issues/714)) ([8e93e7f](https://github.com/jimhigson/head-over-heels-online/commit/8e93e7f5ca300203bf58015c7d8b8a90d627e975))


### Room Changes

* moonbase2, moonbase4: remove room skip by diagonal jumping ([#713](https://github.com/jimhigson/head-over-heels-online/issues/713)) ([f4cba97](https://github.com/jimhigson/head-over-heels-online/commit/f4cba97f5fd658abf1f66842dd0af260ec27bd14))
* moonbase16: make less confusing by adding more drums to use to pile up to jump over volcanos ([#700](https://github.com/jimhigson/head-over-heels-online/issues/700)) ([88c7ffd](https://github.com/jimhigson/head-over-heels-online/commit/88c7ffd74f3fb885c7d7aaf1f58b4e9e9d56ce75))
* moonbase20, moonbase23: arrow rooms have arrow centred in room (unlike original game) ([#699](https://github.com/jimhigson/head-over-heels-online/issues/699)) ([8b7f2e0](https://github.com/jimhigson/head-over-heels-online/commit/8b7f2e027b181fcc7e994b2e715a8197c52251bf))


### Sprite Changes

* make sliding blocks stand out a bit better from the floor in moonbase arrow rooms ([#703](https://github.com/jimhigson/head-over-heels-online/issues/703)) ([4a306e4](https://github.com/jimhigson/head-over-heels-online/commit/4a306e4bf1723738c2d1937c53ccae0702760b83))
* slightly more expressive Heels falling sprites for towards and right direction ([#708](https://github.com/jimhigson/head-over-heels-online/issues/708)) ([36d695f](https://github.com/jimhigson/head-over-heels-online/commit/36d695f49dd8b5733290dfd9c9b4659dfce15019))


### Editor Changes

* editor highlighted/selected items render dark pixels as black ([#695](https://github.com/jimhigson/head-over-heels-online/issues/695)) ([7f4dfa5](https://github.com/jimhigson/head-over-heels-online/commit/7f4dfa5187a5dfc57fa4261405295f8df7eb1214))

## [1.17.1](https://github.com/jimhigson/head-over-heels-online/compare/v1.17.0...v1.17.1) (2026-02-03)


### Bug Fixes

* add ampersand char to bitmap font ([#691](https://github.com/jimhigson/head-over-heels-online/issues/691)) ([eb297eb](https://github.com/jimhigson/head-over-heels-online/commit/eb297eb208e9208bd0cb0b21dc9ed00836da6f02))
* head looking sideways to the camera partial redraw ([#693](https://github.com/jimhigson/head-over-heels-online/issues/693)) ([fb95567](https://github.com/jimhigson/head-over-heels-online/commit/fb9556791a4661053c024b861ec80eab95e224a7))

## [1.17.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.16.3...v1.17.0) (2026-01-27)


### Features

* emperor's guardian looks a bit more distinct ([#687](https://github.com/jimhigson/head-over-heels-online/issues/687)) ([5a462cb](https://github.com/jimhigson/head-over-heels-online/commit/5a462cb8013b19738eb41e01b23cac272fff74be))


### Room Changes

* blacktooth24: spring aligned with doorway ([#688](https://github.com/jimhigson/head-over-heels-online/issues/688)) ([d682624](https://github.com/jimhigson/head-over-heels-online/commit/d682624bfdfa2a1d0d11ff5a82627fbee8947d02))

## [1.16.3](https://github.com/jimhigson/head-over-heels-online/compare/v1.16.2...v1.16.3) (2026-01-26)


### Bug Fixes

* (almost) pointless early load to keep db happy ([#681](https://github.com/jimhigson/head-over-heels-online/issues/681)) ([a5ba237](https://github.com/jimhigson/head-over-heels-online/commit/a5ba237dcadbbb3cef6431e94ab02a802b7db69d))
* update codegen, add github workflow so does not go out of date again ([#682](https://github.com/jimhigson/head-over-heels-online/issues/682)) ([d54763c](https://github.com/jimhigson/head-over-heels-online/commit/d54763c2b3c8ac722a5d8b109c917ef292e734f6))


### Editor Changes

* editor shows map rooms in black ([#683](https://github.com/jimhigson/head-over-heels-online/issues/683)) ([1ef2daa](https://github.com/jimhigson/head-over-heels-online/commit/1ef2daa9d8b9139bbd6a38f9f018196b9c99cabb))

## [1.16.2](https://github.com/jimhigson/head-over-heels-online/compare/v1.16.1...v1.16.2) (2026-01-23)


### Bug Fixes

* don't play music when  getting a crown if user has mute turned on ([#679](https://github.com/jimhigson/head-over-heels-online/issues/679)) ([69d09a5](https://github.com/jimhigson/head-over-heels-online/commit/69d09a5714383fa25984f9f303d156e9787f1620))

## [1.16.1](https://github.com/jimhigson/head-over-heels-online/compare/v1.16.0...v1.16.1) (2026-01-21)


### Bug Fixes

* fix some inconsistent shading on dark room sprites ([#677](https://github.com/jimhigson/head-over-heels-online/issues/677)) ([d50b2d5](https://github.com/jimhigson/head-over-heels-online/commit/d50b2d5ad227045dce269517396bf36ce0b2a528))

## [1.16.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.15.0...v1.16.0) (2026-01-19)


### Features

* slight Heels redraw when side-on to the camera ([#674](https://github.com/jimhigson/head-over-heels-online/issues/674)) ([8de1b6b](https://github.com/jimhigson/head-over-heels-online/commit/8de1b6beeb33f64ae203945dc665df6743f00f9a))
* slightly change look of confirm quit dialog ([#673](https://github.com/jimhigson/head-over-heels-online/issues/673)) ([37c9675](https://github.com/jimhigson/head-over-heels-online/commit/37c9675a2fecad11351711237319b9b72fa9cfbd))


### Bug Fixes

* regression where carry button always visible, now only when got the bag ([#672](https://github.com/jimhigson/head-over-heels-online/issues/672)) ([e1c742c](https://github.com/jimhigson/head-over-heels-online/commit/e1c742c74370f7d1253059ff6031d7201e01ed97))

## [1.15.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.14.1...v1.15.0) (2026-01-14)


### Features

* animate toaster sprites ([#663](https://github.com/jimhigson/head-over-heels-online/issues/663)) ([8832955](https://github.com/jimhigson/head-over-heels-online/commit/88329553a33b52fff7a8c90e1210666fb3c94e18))
* disabled and doughnutted sprites also use an updated spritesheet, not filters applied per-frame ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* doorframes cast shadows on items in doorway ([#666](https://github.com/jimhigson/head-over-heels-online/issues/666)) ([5cedd02](https://github.com/jimhigson/head-over-heels-online/commit/5cedd028c7ca20456d4354b924e4d87cad0bfc55))
* heels sprites get more red pixels (less brown/grey) so they look more colourful ([b8b4552](https://github.com/jimhigson/head-over-heels-online/commit/b8b4552b12d1c878041a5d33390f47effd23e555))
* improved texture monitoring (call textureInspector() on browser console) ([#661](https://github.com/jimhigson/head-over-heels-online/issues/661)) ([ce963ee](https://github.com/jimhigson/head-over-heels-online/commit/ce963ee05fcb42b9112c2dd41ab20e54e0491de9))
* moonbase: floor re-colourisation, more consistent lighting on walls ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* playable characters always rotate clockwise when turning 180º ([#660](https://github.com/jimhigson/head-over-heels-online/issues/660)) ([a43bc9f](https://github.com/jimhigson/head-over-heels-online/commit/a43bc9f6ce1b72499037dea7cce0d72b5c849d27))
* redraw Head when facing fully towards the camera to be more in fitting with original game sprites ([fbafad8](https://github.com/jimhigson/head-over-heels-online/commit/fbafad8729d01a7060ebfbbb52519199f7aca768))
* rendering refactor and general game-wide visual uplift ([#655](https://github.com/jimhigson/head-over-heels-online/issues/655)) ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* room-specific sprites are now generated from an updated spritesheet, not filters applied per-frame ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* shadows are darker; shadows appear on 'black' parts of floors, since they are now near-black (not pure black) ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* smoother animation on conveyors ([#657](https://github.com/jimhigson/head-over-heels-online/issues/657)) ([b05f672](https://github.com/jimhigson/head-over-heels-online/commit/b05f672b1024162e5b86ab1c8c98153dcb20ac70))
* teleporter sprites re-colourised ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* throttle frame rate when paused to reduce CPU/GPU load ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* use p3 colour space for more vibrant colours in game, menu, and map ([#659](https://github.com/jimhigson/head-over-heels-online/issues/659)) ([1319e5a](https://github.com/jimhigson/head-over-heels-online/commit/1319e5a5950d26eb5a20a50fdec0dcd6317847e7))


### Bug Fixes

* fix bug where on-screen buttons don't appear pressed while actions are being handled ([bb2e74a](https://github.com/jimhigson/head-over-heels-online/commit/bb2e74a76e770700a30bd811d3c27db089e458fb))
* rooms with shadows indicating invisible walls on the two sides closest to the camera no longer have a bright square on near corner ([#667](https://github.com/jimhigson/head-over-heels-online/issues/667)) ([f4ef85a](https://github.com/jimhigson/head-over-heels-online/commit/f4ef85a987db869517863dcabfeddae2fbd3e9cd))


### Sprite Changes

* heads sprites stray pixels while blinking ([#658](https://github.com/jimhigson/head-over-heels-online/issues/658)) ([b8b4552](https://github.com/jimhigson/head-over-heels-online/commit/b8b4552b12d1c878041a5d33390f47effd23e555))
* more colourful Heels sprites ([#662](https://github.com/jimhigson/head-over-heels-online/issues/662)) ([fbafad8](https://github.com/jimhigson/head-over-heels-online/commit/fbafad8729d01a7060ebfbbb52519199f7aca768))
* recolour spiky balls, bubble bots, and dark moonbase doors ([#665](https://github.com/jimhigson/head-over-heels-online/issues/665)) ([014d116](https://github.com/jimhigson/head-over-heels-online/commit/014d1161681b729f859e11a2fe6c93e51c47d0b9))
* various sprite updates ([#669](https://github.com/jimhigson/head-over-heels-online/issues/669)) ([d724a78](https://github.com/jimhigson/head-over-heels-online/commit/d724a78f687b8ccd18d2ec0755860ec65680a85f))

## [1.14.1](https://github.com/jimhigson/head-over-heels-online/compare/v1.14.0...v1.14.1) (2025-12-30)


### Bug Fixes

* playable characters face wrong way coming in/out of symbiosis ([#653](https://github.com/jimhigson/head-over-heels-online/issues/653)) ([740b418](https://github.com/jimhigson/head-over-heels-online/commit/740b418ffa2b1f4a11fae27200d16d2013309687))

## [1.14.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.13.0...v1.14.0) (2025-12-24)


### Features

* add grace to allow player to continue running at previous speed after very short (250ms) interuption in walk inputs ([#651](https://github.com/jimhigson/head-over-heels-online/issues/651)) ([90e0008](https://github.com/jimhigson/head-over-heels-online/commit/90e00085e07f0216a2a130deb8bfadaa02b0a6e3))
* advertise the map from pause screen ([#639](https://github.com/jimhigson/head-over-heels-online/issues/639)) ([9c2746e](https://github.com/jimhigson/head-over-heels-online/commit/9c2746eecbaf51dab07542e9c46a486c7a1c0aa6))
* optimise - render door legs as a single texture ([#638](https://github.com/jimhigson/head-over-heels-online/issues/638)) ([471654e](https://github.com/jimhigson/head-over-heels-online/commit/471654e22c509801f793623da1680c341cb337e7))
* visually player rotates towards new facing direction if turning &lt; 180º ([#650](https://github.com/jimhigson/head-over-heels-online/issues/650)) ([30d2d30](https://github.com/jimhigson/head-over-heels-online/commit/30d2d3061bc3e5749eb25496e66da39b5f6b27e1))


### Bug Fixes

* bug where short hits on movement keys would sometimes not cause any movement ([#652](https://github.com/jimhigson/head-over-heels-online/issues/652)) ([b6b663a](https://github.com/jimhigson/head-over-heels-online/commit/b6b663ae96f3120b1b833bf1b696f52400a4aa42))


### Room Changes

* blacktooth37, bookworld11, bookworld21, bookworld24, bookworld6: room layout changed from original, but is truer to the puzzle of the original in the physics of the new engine ([#647](https://github.com/jimhigson/head-over-heels-online/issues/647)) ([c82af01](https://github.com/jimhigson/head-over-heels-online/commit/c82af01ea9a4c7efcc0226e114f92b5215d5a6f6))
* blacktooth73, bookworld21: refactor room to be easier to visually parse ([#649](https://github.com/jimhigson/head-over-heels-online/issues/649)) ([dfcc270](https://github.com/jimhigson/head-over-heels-online/commit/dfcc270df4e512760a379c89bbc12ca96b45350c))


### Sprite Changes

* heels more consistent shading between angles ([#643](https://github.com/jimhigson/head-over-heels-online/issues/643)) ([fd2c464](https://github.com/jimhigson/head-over-heels-online/commit/fd2c4647d329b68394f37b255c9695589ba54578))
* minor playable character redraw ([#641](https://github.com/jimhigson/head-over-heels-online/issues/641)) ([da0f9f8](https://github.com/jimhigson/head-over-heels-online/commit/da0f9f834d6835b41ac721116fa22eca77d414bf))
* reshade Heels colourisation; make dimmed palette a bit closer to the normal one ([#644](https://github.com/jimhigson/head-over-heels-online/issues/644)) ([0b10530](https://github.com/jimhigson/head-over-heels-online/commit/0b10530613d2a762c1198eb7cf1dd6e2606dc0b8))
* slight head recolour ([#645](https://github.com/jimhigson/head-over-heels-online/issues/645)) ([98136d6](https://github.com/jimhigson/head-over-heels-online/commit/98136d6f9de83766b72e1b206fe2a860f5977e01))

## [1.13.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.12.0...v1.13.0) (2025-12-02)


### Features

* helicopter lifts cast animated shadows ([#637](https://github.com/jimhigson/head-over-heels-online/issues/637)) ([191f31d](https://github.com/jimhigson/head-over-heels-online/commit/191f31d69c453fb0a4a902bddafa9862a16dc3a5))
* smoother Heels sprite walking animation (modified sprites from original) ([#636](https://github.com/jimhigson/head-over-heels-online/issues/636)) ([92e6778](https://github.com/jimhigson/head-over-heels-online/commit/92e6778423f506b32452553862a904e95e1330ef))


### Bug Fixes

* crt emulation off by default ([#634](https://github.com/jimhigson/head-over-heels-online/issues/634)) ([3c35808](https://github.com/jimhigson/head-over-heels-online/commit/3c3580834d864b3aa37ac250f26d82e664cf3354))
* dynamically only load umami script when tracking is enabled ([#632](https://github.com/jimhigson/head-over-heels-online/issues/632)) ([e14f83e](https://github.com/jimhigson/head-over-heels-online/commit/e14f83e90af3a9ada5f1bde3615f4ae0e51d6d68))
* fps counter is more reliable ([#630](https://github.com/jimhigson/head-over-heels-online/issues/630)) ([dd37996](https://github.com/jimhigson/head-over-heels-online/commit/dd37996f1b6ba0af2633ade19abfb12884b4c7ce))
* mask app version so visual regression tests pass when version numbers have changed ([#631](https://github.com/jimhigson/head-over-heels-online/issues/631)) ([1650ade](https://github.com/jimhigson/head-over-heels-online/commit/1650aded05e4b6e7245c865a57b4ea81ca7a077c))


### Sprite Changes

* improved lighting on Head sprite ([#633](https://github.com/jimhigson/head-over-heels-online/issues/633)) ([517a974](https://github.com/jimhigson/head-over-heels-online/commit/517a9745e5790d3b006569e4257e41c08e995579))
* sprites - smoother lighting/shading for Head ([92e6778](https://github.com/jimhigson/head-over-heels-online/commit/92e6778423f506b32452553862a904e95e1330ef))

## [1.12.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.11.0...v1.12.0) (2025-11-30)


### Features

* make main palette slightly more saturated and contrasty ([#625](https://github.com/jimhigson/head-over-heels-online/issues/625)) ([94594cd](https://github.com/jimhigson/head-over-heels-online/commit/94594cdee1d062055f49a3041a424bf06c429938))
* sprite - touched up door and conveyor rendering ([#622](https://github.com/jimhigson/head-over-heels-online/issues/622)) ([96a838d](https://github.com/jimhigson/head-over-heels-online/commit/96a838da02991d46bd0db5dac673bcf1e30acd5b))


### Room Changes

* blacktooth37: add an extra white rabbit for Heels to get by jumping on deactivated monsters ([#623](https://github.com/jimhigson/head-over-heels-online/issues/623)) ([d3b6ddc](https://github.com/jimhigson/head-over-heels-online/commit/d3b6ddcef85337205f771cf4e7d1a1efc6866d43))


### Sprite Changes

* brighter blue in palette ([#629](https://github.com/jimhigson/head-over-heels-online/issues/629)) ([90f2de2](https://github.com/jimhigson/head-over-heels-online/commit/90f2de2c372c788498ed036c28d498914a6a90d5))
* more colourful main characters ([#628](https://github.com/jimhigson/head-over-heels-online/issues/628)) ([bc3e457](https://github.com/jimhigson/head-over-heels-online/commit/bc3e457a51b9966f114348075deab61cc03fe35e))


### Editor Changes

* resolve lock-ups in editor when: 1) undo removes the selected item; 2) trying to move a door outside of the room; 3) allow doors only to be mouse-dragged along the wall, not out of it ([#612](https://github.com/jimhigson/head-over-heels-online/issues/612)) ([0c25b14](https://github.com/jimhigson/head-over-heels-online/commit/0c25b1439fe7307c85734a49f61fcb19b53df698))

## [1.11.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.10.0...v1.11.0) (2025-11-24)


### Features

* shadows projected onto playable characters ([#620](https://github.com/jimhigson/head-over-heels-online/issues/620)) ([d5dda1e](https://github.com/jimhigson/head-over-heels-online/commit/d5dda1ee24d0a2c10adf02b50e2c41c3d3c61a6e))

## [1.10.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.9.0...v1.10.0) (2025-11-23)


### Features

* heels can jump-carry immediately on landing if inputs are held, head can auto-fire doughnuts if input held ([#594](https://github.com/jimhigson/head-over-heels-online/issues/594)) ([98a8317](https://github.com/jimhigson/head-over-heels-online/commit/98a8317bcea3ea4287aeabfda181a82e86e7e4b8))
* hitting jump+carry when carrying a spring gets the extra jump height from the spring ([#604](https://github.com/jimhigson/head-over-heels-online/issues/604)) ([46222c9](https://github.com/jimhigson/head-over-heels-online/commit/46222c9161489c1e9ea15908a9a4fe2be401953c))
* physics engine now allows players to push in x/y more quickly, and in z more slowly (used to be the same in both) since pushing upwards just as easily as horizontally felt unnatural ([#591](https://github.com/jimhigson/head-over-heels-online/issues/591)) ([a34cf7b](https://github.com/jimhigson/head-over-heels-online/commit/a34cf7b034eefd05323a70f0896ca8be94293e8c))
* redraw several shadow masks, and render shadows with a custom pixel shader ([#600](https://github.com/jimhigson/head-over-heels-online/issues/600)) ([cbceebf](https://github.com/jimhigson/head-over-heels-online/commit/cbceebf63eceacd5e7e35869b725b71f2ac2f28a))
* sliding around objects does not apply if would slide player onto a deadly item or make them fall off a platform ([#603](https://github.com/jimhigson/head-over-heels-online/issues/603)) ([471f99c](https://github.com/jimhigson/head-over-heels-online/commit/471f99c15ef782d337b3c40e4eb5db30fe60dad5))
* slightly redraw some of the heels sprites ([#593](https://github.com/jimhigson/head-over-heels-online/issues/593)) ([6af13e2](https://github.com/jimhigson/head-over-heels-online/commit/6af13e2f81a90d64240f41df4adcb6df9383f8ee))
* slightly refined teleporting effect ([#590](https://github.com/jimhigson/head-over-heels-online/issues/590)) ([d6d4071](https://github.com/jimhigson/head-over-heels-online/commit/d6d40716579a49542baa1f0e82d544465c11437b))


### Bug Fixes

* ensure backwards-compatability with currently deployed game saves ([#615](https://github.com/jimhigson/head-over-heels-online/issues/615)) ([a80c19f](https://github.com/jimhigson/head-over-heels-online/commit/a80c19faf97a57c4ab8ff292d306f32eb23aae65))
* gamespeed reverts to 1.0 after reincarnation ([#599](https://github.com/jimhigson/head-over-heels-online/issues/599)) ([b37241b](https://github.com/jimhigson/head-over-heels-online/commit/b37241b4b9bed2bed7cdd9411bc2ad14e6e9f88e))
* if heels loses a life while carrying an item and head is in the room, the item is dropped ([#596](https://github.com/jimhigson/head-over-heels-online/issues/596)) ([dc05f01](https://github.com/jimhigson/head-over-heels-online/commit/dc05f0152d0311d17208c618ff45397a8576582d))
* on heels leaving a room while carrying an item, if heads is in the room, the item is dropped (no longer vanishes out of the game ([#587](https://github.com/jimhigson/head-over-heels-online/issues/587)) ([c8987ff](https://github.com/jimhigson/head-over-heels-online/commit/c8987ff65e86359fdd88f27ee2d12e8f1a3af18b))
* sliding/rolling items no longer travel in unexpected ways ([#609](https://github.com/jimhigson/head-over-heels-online/issues/609)) ([39f109a](https://github.com/jimhigson/head-over-heels-online/commit/39f109ad0f7b38b404cd4952ff2ab56c075c6872))
* use correct mp3 files for some sound effects that had a badly converted file ([#585](https://github.com/jimhigson/head-over-heels-online/issues/585)) ([44746f9](https://github.com/jimhigson/head-over-heels-online/commit/44746f994e7991b73a5d318625703ef3d38b5390))
* use mp3 for all sound effects ([#583](https://github.com/jimhigson/head-over-heels-online/issues/583)) ([7b9afd4](https://github.com/jimhigson/head-over-heels-online/commit/7b9afd4fb50ff139a8f5354062869c6733493aca))


### Room Changes

* blacktooth18: make room not near-impossible in the remake engine ([#598](https://github.com/jimhigson/head-over-heels-online/issues/598)) ([22628f8](https://github.com/jimhigson/head-over-heels-online/commit/22628f864d0db882114faf8b04e3357881ec2c93))
* blacktooth18, blacktooth67: remove remake-specific skip ([#602](https://github.com/jimhigson/head-over-heels-online/issues/602)) ([940f5a7](https://github.com/jimhigson/head-over-heels-online/commit/940f5a7e3e895571dbde29aae004f99bcb34bd54))
* blacktooth68, egyptus10, penitentiary8: various room tweaks ([#588](https://github.com/jimhigson/head-over-heels-online/issues/588)) ([b7c0fc1](https://github.com/jimhigson/head-over-heels-online/commit/b7c0fc12c2c4035b1aedb4ee3870278521dade22))


### Sprite Changes

* change lighting direction on some main background sprites (volcanos and normal blocks) ([#601](https://github.com/jimhigson/head-over-heels-online/issues/601)) ([948fbcd](https://github.com/jimhigson/head-over-heels-online/commit/948fbcd760957133a1aec2361734320097cacbdd))
* improvements to heels sprites, blocks, armour in blacktooth, and new icons for the editor ([#608](https://github.com/jimhigson/head-over-heels-online/issues/608)) ([33a91dd](https://github.com/jimhigson/head-over-heels-online/commit/33a91ddd6703c28d69e2fc9c8cdcc7fd847031c9))
* more consistent lighting in a few sprites ([#606](https://github.com/jimhigson/head-over-heels-online/issues/606)) ([3af93d0](https://github.com/jimhigson/head-over-heels-online/commit/3af93d082994b736ceb05c294566696dc87fb176))
* more vibrant palette in dimmed rooms ([#597](https://github.com/jimhigson/head-over-heels-online/issues/597)) ([16951ad](https://github.com/jimhigson/head-over-heels-online/commit/16951ad729dea55ee65e2b6175b2dc53b2996195))
* slightly more shiny looking colourisation for conveyors, switches, and stepstools ([#586](https://github.com/jimhigson/head-over-heels-online/issues/586)) ([6cb86d1](https://github.com/jimhigson/head-over-heels-online/commit/6cb86d15d77c77a2c01ddce514bf236193ac8ff4))
* teleporter sprites get a bit more highlight while flashing ([#617](https://github.com/jimhigson/head-over-heels-online/issues/617)) ([81db719](https://github.com/jimhigson/head-over-heels-online/commit/81db7199ce2953d897820f87359c04807d1e8649))
* update colourisation to get lighting right on several sprites ([#589](https://github.com/jimhigson/head-over-heels-online/issues/589)) ([1f535c2](https://github.com/jimhigson/head-over-heels-online/commit/1f535c2f582883f5cd5192c99dc762d18f4db003))


### Editor Changes

* shadows no longer show as white in level editor room preview ([#605](https://github.com/jimhigson/head-over-heels-online/issues/605)) ([392cfd2](https://github.com/jimhigson/head-over-heels-online/commit/392cfd2484e21af1aaff0b3d5f9269ac384b74d6))

## [1.9.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.8.0...v1.9.0) (2025-11-02)


### Features

* colour clash effect while teleporting ([#577](https://github.com/jimhigson/head-over-heels-online/issues/577)) ([27e4ee3](https://github.com/jimhigson/head-over-heels-online/commit/27e4ee340486a733bb5232b022a713d767bb23c7))

## [1.8.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.7.0...v1.8.0) (2025-10-29)


### Features

* joysticks animated when pressed ([#578](https://github.com/jimhigson/head-over-heels-online/issues/578)) ([b40b67f](https://github.com/jimhigson/head-over-heels-online/commit/b40b67fb62d09144c6c4d0563798cb94b2a0dda5))


### Room Changes

* blacktooth78: avoid skip by jumping diagonally from the entrance door threshold ([#580](https://github.com/jimhigson/head-over-heels-online/issues/580)) ([dcbc7db](https://github.com/jimhigson/head-over-heels-online/commit/dcbc7db1c33444993bc6645485e76fb9b3e7f9c7))

## [1.7.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.6.0...v1.7.0) (2025-10-26)


### Features

* add "mixed" as a new default input mode suitable for gamepads with both analogue and digital control ([#569](https://github.com/jimhigson/head-over-heels-online/issues/569)) ([d70ba62](https://github.com/jimhigson/head-over-heels-online/commit/d70ba62abecd69550789bdd50c82cc59051b97b6))
* allow radial d-pads to be used, specifically the 8bitdo ultimate 2c wired ([#572](https://github.com/jimhigson/head-over-heels-online/issues/572)) ([bb2f2a1](https://github.com/jimhigson/head-over-heels-online/commit/bb2f2a1591fef2673148f40c380216cac9319a74))
* improved some input presets ([#575](https://github.com/jimhigson/head-over-heels-online/issues/575)) ([ad18306](https://github.com/jimhigson/head-over-heels-online/commit/ad183069e79b17787876c575b7fee8f2a5290e9b))
* move display options into their own sub-menu ([#571](https://github.com/jimhigson/head-over-heels-online/issues/571)) ([8de6169](https://github.com/jimhigson/head-over-heels-online/commit/8de61696a6544f5eef15902326ff714ef9aa442e))
* narrower lowercase 'r' in bitmap font ([#573](https://github.com/jimhigson/head-over-heels-online/issues/573)) ([6ea0079](https://github.com/jimhigson/head-over-heels-online/commit/6ea007951e4caebdc72d64384f3e3e2db6196c8e))


### Bug Fixes

* don't show as 'custom' input preset when no input has been mapped ([#574](https://github.com/jimhigson/head-over-heels-online/issues/574)) ([6bd0363](https://github.com/jimhigson/head-over-heels-online/commit/6bd0363e14dbe74ac95231986f92f9d34b125433))
* heels blinks like head on main menu screen ([#564](https://github.com/jimhigson/head-over-heels-online/issues/564)) ([e2b6a65](https://github.com/jimhigson/head-over-heels-online/commit/e2b6a658c6efbf17d57119c3b001410a33c9a005))
* if putting down a carried item causes Heels to touch a reincarnation fish, don't create a bugged save with a duplicate of the item put down (both in the bag and in the room) - this would cause crashed on reloading the reincarnation point ([#570](https://github.com/jimhigson/head-over-heels-online/issues/570)) ([58994cf](https://github.com/jimhigson/head-over-heels-online/commit/58994cf6040b3f1ca6e835dfc9fae712a03315e7))


### Sprite Changes

* add a lower-case (variable width) version of a slash to the game font ([#565](https://github.com/jimhigson/head-over-heels-online/issues/565)) ([a8bf517](https://github.com/jimhigson/head-over-heels-online/commit/a8bf51731ce563c7aa87626ddfc42f94a27fba5d))
* update lift colourisation ([#576](https://github.com/jimhigson/head-over-heels-online/issues/576)) ([28c7c30](https://github.com/jimhigson/head-over-heels-online/commit/28c7c3086e6add7a71dfd104144f83c4091286ea))

## [1.6.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.5.0...v1.6.0) (2025-10-15)


### Features

* make crt effect more subtle ([#556](https://github.com/jimhigson/head-over-heels-online/issues/556)) ([4080e85](https://github.com/jimhigson/head-over-heels-online/commit/4080e853d09efdc3a0e99f11facc4781a011df15))
* make dimmed rooms appear more vibrant ([#559](https://github.com/jimhigson/head-over-heels-online/issues/559)) ([8ddcfed](https://github.com/jimhigson/head-over-heels-online/commit/8ddcfedada7bbba4d1122f342371ad603642ea79))
* update snapshot tests to run in parellel batches; make items dissapearing on room entry render the bubbles deterministicly so that tests do not depend on room order ([#549](https://github.com/jimhigson/head-over-heels-online/issues/549)) ([2ac95a0](https://github.com/jimhigson/head-over-heels-online/commit/2ac95a07edf15c2397c976e31bc4f675cce5dcff))
* workflows now run on arm64 (not amd64) architecture ([#560](https://github.com/jimhigson/head-over-heels-online/issues/560)) ([6815d1c](https://github.com/jimhigson/head-over-heels-online/commit/6815d1cf67b1474219f13af13bb7abf084a432e4))


### Bug Fixes

* pause/hold banner had unequal spacing on each side ([#557](https://github.com/jimhigson/head-over-heels-online/issues/557)) ([cb673ff](https://github.com/jimhigson/head-over-heels-online/commit/cb673ff620232599eeed78483d6fc44b04a4038c))


### Room Changes

* egyptus2, egyptus3: more solid-looking egyptus floors ([#553](https://github.com/jimhigson/head-over-heels-online/issues/553)) ([2754e9f](https://github.com/jimhigson/head-over-heels-online/commit/2754e9fafef955e7ba09d3095c1b961db460042f))
* egyptus7: small changes ([#551](https://github.com/jimhigson/head-over-heels-online/issues/551)) ([d9e0973](https://github.com/jimhigson/head-over-heels-online/commit/d9e097312f62b1ed9bd9593ce3a3acfbcc27e9e3))


### Sprite Changes

* market scenery improved colourisation on the bricks above the stalls ([#562](https://github.com/jimhigson/head-over-heels-online/issues/562)) ([9f562c5](https://github.com/jimhigson/head-over-heels-online/commit/9f562c5f087da725d825c774011814f18e3fa663))


### Editor Changes

* editor annotations tell user which monsters will wake when the player goes near ([#552](https://github.com/jimhigson/head-over-heels-online/issues/552)) ([7dba80b](https://github.com/jimhigson/head-over-heels-online/commit/7dba80be1e395871f6811000b8749adb496a2b0c))

## [1.5.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.4.0...v1.5.0) (2025-10-12)


### Features

* game mechanics now constrain item movement to 1.5x its normal speed. Prevents extremely fast movement when an item is on top of another item, especially if there is a stack of items which are all moving ([#548](https://github.com/jimhigson/head-over-heels-online/issues/548)) ([f80febb](https://github.com/jimhigson/head-over-heels-online/commit/f80febb9b1ae8dff4b7bea9db25da211b0b9ef9e))
* make easier for head to fall into some small gaps while drifting downwards by applying more sliding vectors ([#547](https://github.com/jimhigson/head-over-heels-online/issues/547)) ([c0dc2cb](https://github.com/jimhigson/head-over-heels-online/commit/c0dc2cb74cfe997c6c782d9137910f26d1e7930b))
* standardise the options menus ([#546](https://github.com/jimhigson/head-over-heels-online/issues/546)) ([a36ba72](https://github.com/jimhigson/head-over-heels-online/commit/a36ba72d3232b8de60cc2190c5a67cd9f81b271d))

## [1.4.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.3.0...v1.4.0) (2025-10-09)


### Features

* cyan rooms get blue/grey shadows; generally darker mid/dark tones in most rooms ([#542](https://github.com/jimhigson/head-over-heels-online/issues/542)) ([dfe61cd](https://github.com/jimhigson/head-over-heels-online/commit/dfe61cda9b5ba2186d8eabfaf309fde59b718eaa))


### Bug Fixes

* picking items up also gets coyote time, for running and jumping and picking up items, to pick up for a short time after leaving the item ([#544](https://github.com/jimhigson/head-over-heels-online/issues/544)) ([07f39dc](https://github.com/jimhigson/head-over-heels-online/commit/07f39dcce017c69f682d7ddd9145fb95654daed8))


### Editor Changes

* lower-case text in editor room annotations ([#543](https://github.com/jimhigson/head-over-heels-online/issues/543)) ([83b7cdb](https://github.com/jimhigson/head-over-heels-online/commit/83b7cdba71edc1020a61ea22efd12452d4783112))

## [1.3.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.2.0...v1.3.0) (2025-10-09)


### Features

* make crt emulation brighter overall ([#538](https://github.com/jimhigson/head-over-heels-online/issues/538)) ([53a16f5](https://github.com/jimhigson/head-over-heels-online/commit/53a16f5e9d4fa07e97d1a1728b54e5919445947a))
* make easier to walk though doors by applying sliding even if more misalligned than before ([#537](https://github.com/jimhigson/head-over-heels-online/issues/537)) ([7cd27dc](https://github.com/jimhigson/head-over-heels-online/commit/7cd27dc8251686523ba52aeb410c1f9c0507db3c))
* make some monster sounds quieter ([#539](https://github.com/jimhigson/head-over-heels-online/issues/539)) ([ee189b5](https://github.com/jimhigson/head-over-heels-online/commit/ee189b5be1e156ca10df5a5d233bd453bd7ad885))


### Bug Fixes

* update shader library to not crash on windows/chrome/d3d ([#540](https://github.com/jimhigson/head-over-heels-online/issues/540)) ([6253c0c](https://github.com/jimhigson/head-over-heels-online/commit/6253c0c18c6f5d1ae7355be75625d2e8bfe916f1))

## [1.2.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.1.1...v1.2.0) (2025-10-08)


### Features

* helpful sliding vectors now discriminate pushable/static obstructions ([#528](https://github.com/jimhigson/head-over-heels-online/issues/528)) ([a521721](https://github.com/jimhigson/head-over-heels-online/commit/a52172154cd2c6cf7aab49b314e3088d131a9846))
* hyphens in docs are narrower ([#529](https://github.com/jimhigson/head-over-heels-online/issues/529)) ([9d7106d](https://github.com/jimhigson/head-over-heels-online/commit/9d7106d6650436df1cd47b61843500ae131e3389))
* use F8, F9, F10 to change display settings in default keybindings ([#535](https://github.com/jimhigson/head-over-heels-online/issues/535)) ([99a9a38](https://github.com/jimhigson/head-over-heels-online/commit/99a9a3819018689ddc67b633f670d81711799376))


### Bug Fixes

* better (but not perfect) fullscreen in PWAs under iOS26 ([#533](https://github.com/jimhigson/head-over-heels-online/issues/533)) ([337f6a2](https://github.com/jimhigson/head-over-heels-online/commit/337f6a22efb59e3d5aa1c00b81881f67a5268d70))
* do not apply sliding to help walk around joystick items, since we want to keep pushing these ([#536](https://github.com/jimhigson/head-over-heels-online/issues/536)) ([9f1f03d](https://github.com/jimhigson/head-over-heels-online/commit/9f1f03d9b1a45cfe4741d3b0ca634854cb8fe4c9))
* minor footer allignment ([#530](https://github.com/jimhigson/head-over-heels-online/issues/530)) ([a4e928b](https://github.com/jimhigson/head-over-heels-online/commit/a4e928b68f62c016303b1145dab0d2c74636c8f3))
* more modern default keys, hold dialog minor formatting (now called PAUSE, not "Hold") ([#531](https://github.com/jimhigson/head-over-heels-online/issues/531)) ([b82f6bc](https://github.com/jimhigson/head-over-heels-online/commit/b82f6bcda1c0747dfc6e12109179d4f2c8ad6712))


### Room Changes

* finalroom: congratulations scroll minor rewrite ([#532](https://github.com/jimhigson/head-over-heels-online/issues/532)) ([efa4b88](https://github.com/jimhigson/head-over-heels-online/commit/efa4b88933998a333532d78c93bed3f4652fc004))

## [1.1.1](https://github.com/jimhigson/head-over-heels-online/compare/v1.1.0...v1.1.1) (2025-10-08)


### Editor Changes

* update editor ui to properly use upper/lower case characters ([#524](https://github.com/jimhigson/head-over-heels-online/issues/524)) ([3ff70a2](https://github.com/jimhigson/head-over-heels-online/commit/3ff70a255efaa03cae5a6d360122f7d44506b8b1))

## [1.1.0](https://github.com/jimhigson/head-over-heels-online/compare/v1.0.0...v1.1.0) (2025-10-07)


### Features

* add lowercase letters to spritesheet/font ([#514](https://github.com/jimhigson/head-over-heels-online/issues/514)) ([ec90d1e](https://github.com/jimhigson/head-over-heels-online/commit/ec90d1e09cdb45b2c4a27d5f98cd9d6d32ff4e74))
* make some menu items always double-height text to clean up the dialogs ([#522](https://github.com/jimhigson/head-over-heels-online/issues/522)) ([33d07f1](https://github.com/jimhigson/head-over-heels-online/commit/33d07f17b4db634226842a59e3f88215c4a5ef0f))
* separate keys and controller inputs on controls binding dialog ([#517](https://github.com/jimhigson/head-over-heels-online/issues/517)) ([3b2dc7a](https://github.com/jimhigson/head-over-heels-online/commit/3b2dc7add2f87ccc48c28eb05a819204cecda3e9))

## 1.0.0 (2025-10-06)


### Features

* add black point manipulation to crt emulation mode ([#497](https://github.com/jimhigson/head-over-heels-online/issues/497)) ([3f201f5](https://github.com/jimhigson/head-over-heels-online/commit/3f201f5bf5e8d7267e7b75025cbe40d8c3317aff))
* disabled hud icons now appear as fully grey, with blue/pink colour highlights as an exception for the character icons (when the character is not selected) ([#498](https://github.com/jimhigson/head-over-heels-online/issues/498)) ([bc9827f](https://github.com/jimhigson/head-over-heels-online/commit/bc9827f419ec658631d6ba1bab556e727f60a6a1))
* helpful sliding (like when walking into doorframes) now works for collisions against an unmoving item - this helps avoid getting snagged on items when walking in rooms, if the player just barely catches on the item. It is not applied while ascending in a jump, or this makes it harder to jump on top of items &lt;video src=gfx/screenshots/slidingmovement.mp4 /&gt; ([#500](https://github.com/jimhigson/head-over-heels-online/issues/500)) ([cf254de](https://github.com/jimhigson/head-over-heels-online/commit/cf254de784dce61a4d9d36758c52e92219fe9359))
* make running and jumping off the edge of platforms a little more lenient by giving ~80ms grace (a few more frames) to make the jump after leaving the platform ([#501](https://github.com/jimhigson/head-over-heels-online/issues/501)) ([c9c2f03](https://github.com/jimhigson/head-over-heels-online/commit/c9c2f03e3061bab058874e6e870a98f958e93021))


### Bug Fixes

* bug where characters could jump off nothing if respawning into a roon they entered by falling from above ([#515](https://github.com/jimhigson/head-over-heels-online/issues/515)) ([149bd05](https://github.com/jimhigson/head-over-heels-online/commit/149bd05c989d008fd41494933aa5f639cf1178ff))


### Miscellaneous Chores

* initial release managed by release-please ([#504](https://github.com/jimhigson/head-over-heels-online/issues/504)) ([992b9c0](https://github.com/jimhigson/head-over-heels-online/commit/992b9c0eab3bff42dc70250b1847001f4f4a1a9a))

## 2025-10-02
* Final room has a door that lets player end the game
* Getting to freedom contributes to final score
* Getting to freedom shown on final score dialog
* Palette swop on scenery players (citizens of Freedom in the final room) to make them look different from players

## 2025-09-30
* update to version 0.3.3 of [the crt shaders](https://github.com/jimhigson/jims_shaders.git)
## 2025-09-28

* slower characters (ie, Head, slow monsters) in game run faster by an extra 20% (separate from the 1.2x default speed-up, so 1.44x total if kept at default)
* fast characters stay the same speed (ie, Heels, fast monsters)

## 2025-09-28
* bookworld22 room - portable sticks item not hidden behind the door on entry; makes it less visually confusing

## 2025-09-27

### Retrospec lives model

The game got pretty weird if one character (Head or Heels) lost all their lives. What is the other one supposed to do?
Adopted the Retrospec remake model:

* If one character loses all lives, and other has >2, other sacrifices 2, to give 1 to the character who lost
* If one character loses all lives, and other has exactly 2, other sacrifices 1, to give 1 to the character who lost (continue with 1 each)
* If other has 1, character goes to zero and is out of the game

### room edits

* Deliberately modified room `blacktooth29` from original game to prevent players from getting into an unwinnable lives-lost loop when jumping from the room above  

## 2025-09-11
* user can choose game speed from the menu (1x, 1.2x, 1.5x, 2x)
* 1.2x is now the default game speed
## 2025-09-03

### Look shift

* allow looking around the room by holding a key/button and pressing direction
* default to l2 on gamepad and C on keyboards
* mobile/touch controls not affected

## 2025-09-02

### Stationary lift bug fix

* stationary lifts (elevators) with top extent of travel equal to bottom no longer move slightly, so they are stable to stand on.
