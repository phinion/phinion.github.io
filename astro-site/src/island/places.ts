// Two compositions of the same island. Coordinates are board pixels.
// horizon: where the sea meets the sky.
// places: foot of each landmark and its drawing scale. falls: x, y, width, height.
export const layouts = {
  wide: {
    size:[1600,1060], horizon:196, home:[760,704],
    places:{studio:[800,352,1.02],laboratory:[318,368,.86],library:[1268,370,.84],university:[262,690,.88],arcade:[1340,692,.86],house:[936,870,.92]},
    falls:[[602,388,56,170],[1002,388,56,170],[206,408,46,150],[1392,410,46,150],[318,738,46,112],[888,922,56,96]],
    creature:[118,890,.85], boat:[1360,930,1.05],
    clouds:[[150,130,1],[520,90,.8],[1090,120,.75],[1460,100,1.05],[-240,110,1],[1850,130,1],[800,20,.7]],
    routes:{
      studio:'M760 704C790 650 800 610 800 570V426C794 408 740 400 706 384',
      laboratory:'M760 704C660 730 570 678 490 676C444 676 432 640 432 592V416C428 404 420 396 412 390',
      library:'M760 704C900 740 1020 678 1112 676C1156 676 1168 640 1168 592V416C1172 404 1180 396 1188 390',
      arcade:'M760 704C900 740 1020 678 1112 676C1150 680 1190 704 1214 718',
      university:'M760 704C660 730 570 678 490 676C440 680 410 704 384 718',
      house:'M760 704C770 780 790 836 846 882',
    },
  },
  tall: {
    size:[1000,1620], horizon:216, home:[400,922],
    places:{studio:[486,372,1.05],laboratory:[222,646,.92],library:[762,648,.86],university:[222,1066,.94],arcade:[800,1068,.92],house:[392,1296,.98]},
    falls:[[552,452,48,372],[628,1410,54,104]],
    creature:[120,1470,.85], boat:[880,1560,1.15],
    clouds:[[60,250,.95],[960,210,1],[-120,900,.8],[1130,1000,.8],[500,60,.7]],
    routes:{
      studio:'M400 922C440 890 468 870 470 814V450C450 430 390 430 330 420',
      laboratory:'M400 922C340 906 306 886 300 838V730C320 706 370 706 404 700',
      library:'M400 922C480 966 540 970 634 988C700 1010 780 1010 780 960S712 930 700 838V730C680 706 630 706 598 700',
      arcade:'M400 922C480 966 540 970 634 988C680 1010 650 1060 640 1110',
      university:'M400 922C380 960 384 1040 388 1110',
      house:'M400 922C410 1010 404 1080 400 1140C390 1200 290 1230 262 1324',
    },
  },
} as const;
export type Layout = keyof typeof layouts;

// Document and phone order, with each place's main colour.
export const places = [
  ['studio','var(--studio)'],
  ['library','var(--library)'],
  ['house','var(--house)'],
  ['arcade','var(--arcade)'],
  ['university','var(--university)'],
  ['laboratory','var(--laboratory-shade)'],
] as const;
