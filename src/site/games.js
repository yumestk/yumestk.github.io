// In display order. Store IDs link to each edition. Aliases are search-only.
const playing = [
  {id:'baldurs-gate-3', title:'Baldur\'s Gate 3', creator:'Larian Studios', type:'game', steam:1086940, aliases:'博德之门3 博德之门 3 bg3 baldurs gate 3 baldur’s gate 3'},
  {id:'chaos-head-noah', title:'CHAOS;HEAD NOAH', creator:'MAGES.', type:'vn', steam:1961950, aliases:'混沌之脑诺亚 混沌之脑 诺亚 chaos head'},
]

const videoGames = [
  {id:'elden-ring', title:'Elden Ring', creator:'FromSoftware', steam:1245620, aliases:'艾尔登法环'},
  {id:'cyberpunk-2077', title:'Cyberpunk 2077', creator:'CD PROJEKT RED', steam:1091500, aliases:'赛博朋克2077'},
  {id:'sekiro', title:'Sekiro: Shadows Die Twice', creator:'FromSoftware', steam:814380, aliases:'只狼 影逝二度 只狼：影逝二度'},
  {id:'persona-5-royal', title:'Persona 5 Royal', creator:'Atlus', steam:1687950, aliases:'女神异闻录5 皇家版 p5r'},
  {id:'persona-3-reload', title:'Persona 3 Reload', creator:'Atlus', steam:2161700, aliases:'女神异闻录3 Reload p3r'},
  {id:'persona-4-golden', title:'Persona 4 Golden', creator:'Atlus', steam:1113000, aliases:'女神异闻录4 黄金版 p4g'},
  {id:'red-dead-redemption-2', title:'Red Dead Redemption 2', creator:'Rockstar Games', steam:1174180, aliases:'荒野大镖客：救赎2 荒野大镖客2 rdr2'},
  {id:'dark-souls-remastered', title:'Dark Souls: Remastered', creator:'QLOC / FromSoftware', steam:570940, aliases:'黑暗之魂：重制版 黑暗之魂1'},
  {id:'dark-souls-3', title:'Dark Souls III', creator:'FromSoftware', steam:374320, aliases:'黑暗之魂3 dark souls 3'},
  {id:'ff7-rebirth', title:'Final Fantasy VII Rebirth', creator:'Square Enix', steam:2909400, aliases:'最终幻想7 重生 ff7 rebirth'},
  {id:'dark-souls-2', title:'Dark Souls II: Scholar of the First Sin', creator:'FromSoftware', steam:335300, aliases:'黑暗之魂2：原罪学者 dark souls 2'},
  {id:'gta-5', title:'Grand Theft Auto V', creator:'Rockstar North', steam:271590, aliases:'侠盗猎车手5 gta5 gta v'},
  {id:'ff7', title:'Final Fantasy VII', creator:'Square', year:1997, steam:39140, aliases:'最终幻想7 ff7 1997'},
  {id:'ff7-remake', title:'Final Fantasy VII Remake', creator:'Square Enix', steam:1462040, aliases:'最终幻想7 重制版 ff7 remake'},
  {id:'yakuza-0', title:'Yakuza 0', creator:'Ryu Ga Gotoku Studio', steam:638970, aliases:'人中之龙0 如龙0'},
  {id:'re4', title:'Resident Evil 4', creator:'Capcom', year:2023, steam:2050650, aliases:'生化危机4 重制版 re4 remake'},
  {id:'silent-hill-2', title:'Silent Hill 2', creator:'Bloober Team', year:2024, steam:2124490, aliases:'寂静岭2 重制版 remake'},
  {id:'spider-man', title:'Marvel’s Spider-Man Remastered', creator:'Insomniac Games', steam:1817070, aliases:'漫威蜘蛛侠 重制版 marvel\'s spider-man'},
  {id:'evil-within', title:'The Evil Within', creator:'Tango Gameworks', steam:268050, aliases:'恶灵附身'},
  {id:'nightreign', title:'Elden Ring Nightreign', creator:'FromSoftware', steam:2622380, aliases:'黑夜君临'},
  {id:'trails-in-the-sky', title:'Trails in the Sky 1st Chapter', creator:'Nihon Falcom', steam:3375780, aliases:'空之轨迹 the first'},
  {id:'re-village', title:'Resident Evil Village', creator:'Capcom', steam:1196590, aliases:'生化危机8：村庄 re8 resident evil 8'},
  {id:'project-diva', title:'Hatsune Miku: Project DIVA Mega Mix+', creator:'SEGA', steam:1761390, aliases:'初音未来 歌姬计划39s+ 39s mega39s'},
  {id:'walking-dead', title:'The Walking Dead: The Telltale Definitive Series', creator:'Skybound Games', steam:1449690, aliases:'行尸走肉 终极系列合集'},
  {id:'detroit', title:'Detroit: Become Human', creator:'Quantic Dream', steam:1222140, aliases:'底特律：变人'},
  {id:'re7', title:'Resident Evil 7 Biohazard', creator:'Capcom', steam:418370, aliases:'生化危机7 re7'},
  {id:'re2', title:'Resident Evil 2', creator:'Capcom', year:2019, steam:883710, aliases:'生化危机2 重制版 re2 remake'},
  {id:'little-nightmares-2', title:'Little Nightmares II', creator:'Tarsier Studios', steam:860510, aliases:'小小梦魇2 little nightmares 2'},
  {id:'forza-4', title:'Forza Horizon 4', creator:'Playground Games', steam:1293830, aliases:'极限竞速：地平线4 fh4'},
  {id:'dead-space', title:'Dead Space', creator:'Motive', year:2023, steam:1693980, aliases:'死亡空间 重制版 remake'},
  {id:'miside', title:'MiSide', creator:'AIHASTO', steam:2527500, aliases:'米塔'},
  {id:'re3', title:'Resident Evil 3', creator:'Capcom', year:2020, steam:952060, aliases:'生化危机3 重制版 re3 remake'},
]

const visualNovels = [
  {id:'clannad', title:'CLANNAD', creator:'Key', steam:324160, aliases:'团子大家族'},
  {id:'muv-luv-alternative', title:'Muv-Luv Alternative', creator:'aNCHOR', steam:802890, aliases:'マブラヴ オルタネイティヴ'},
  {id:'chaos-child', title:'CHAOS;CHILD', creator:'MAGES.', steam:970570, aliases:'混沌之子 chaos child'},
  {id:'raging-loop', title:'Raging Loop', creator:'KEMCO', steam:648100, aliases:'人狼村之谜 レイジングループ'},
  {id:'witch-on-the-holy-night', title:'WITCH ON THE HOLY NIGHT', creator:'TYPE-MOON', steam:2052410, aliases:'魔法使之夜 魔法使いの夜 mahoyo'},
  {id:'ace-attorney', title:'Phoenix Wright: Ace Attorney Trilogy', creator:'Capcom', steam:787480, aliases:'逆转裁判123 逆转裁判 123 成步堂'},
  {id:'yosuga-no-sora', title:'Yosuga no Sora', creator:'Sphere', vndb:1194, aliases:'缘之空 ヨスガノソラ'},
  {id:'white-album', title:'WHITE ALBUM: Memories like Falling Snow', creator:'Aquaplus', steam:2432110, aliases:'白色相簿 重制版'},
  {id:'white-album-2', title:'WHITE ALBUM 2', creator:'Aquaplus', vndb:7771, aliases:'白色相簿2 白色相簿 2 WA2'},
  {id:'totono', title:'YOU and ME and HER: A Love Story', creator:'Nitroplus', steam:1293820, aliases:'你和她和她的恋爱 君と彼女と彼女の恋 totono'},
  {id:'atri', title:'ATRI -My Dear Moments-', creator:'Frontwing / Makura', steam:1230140, aliases:'亚托莉 我挚爱的时光'},
  {id:'steins-gate', title:'STEINS;GATE', creator:'MAGES.', steam:412830, aliases:'命运石之门 steins gate'},
  {id:'family-project', title:'Family Project', creator:'D.O.', vndb:155, aliases:'家族计划 家族計画 kazoku keikaku'},
  {id:'higurashi', title:'Higurashi When They Cry', creator:'07th Expansion', vndb:67, aliases:'寒蝉鸣泣之时 ひぐらしのなく頃に'},
  {id:'kira-kira', title:'KIRA☆KIRA', creator:'OVERDRIVE', vndb:414, aliases:'キラ☆キラ kira kira'},
  {id:'sakura-no-uta', title:'Sakura no Uta', creator:'Makura', vndb:562, aliases:'樱之诗 サクラノ詩'},
  {id:'428-shibuya', title:'428: Shibuya Scramble', creator:'Spike Chunsoft', steam:648580, aliases:'428 被封锁的涩谷'},
  {id:'umineko', title:'Umineko When They Cry', creator:'07th Expansion', vndb:24, aliases:'海猫鸣泣之时 うみねこのなく頃に'},
  {id:'ever17', title:'Ever17', creator:'KID', vndb:17},
  {id:'subahibi', title:'Wonderful Everyday Down the Rabbit-Hole', creator:'KeroQ', vndb:3144, aliases:'素晴らしき日々 美好的每一天 Subahibi Subarashiki Hibi'},
  {id:'remember11', title:'Remember11', creator:'KID', vndb:13}
]

export const games = [
  ...playing.map(work=>({...work,status:'playing'})),
  ...videoGames.map(work=>({...work,type:'game'})),
  ...visualNovels.map(work=>({...work,type:'vn'}))
]
