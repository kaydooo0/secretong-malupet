/**
 * Pompompurin Pixel Art Sprite Library & Canvas Renderer
 * Hand-crafted retro Sanrio pixel art exposed on window.PurinSprites.
 */
(function (global) {
  'use strict';

  const PALETTE = {
    '.': null,        // transparent
    'O': '#4B2117',   // dark cocoa outline
    'Y': '#FFF099',   // butter yellow body
    'L': '#FFF9C8',   // soft cream yellow highlight
    'S': '#F5C761',   // warm honey yellow shadow
    'B': '#A65D3B',   // signature caramel brown beret
    'D': '#7D3F26',   // beret dark shade
    'H': '#C97E56',   // beret highlight
    'P': '#F7A9BC',   // strawberry pastel pink / blush
    'K': '#FFD6E0',   // light pink
    'R': '#E64855',   // cherry red
    'W': '#FFFFFF',   // white cream / sparkle core
    'C': '#F5E2B8',   // warm biscuit / beige
    'G': '#F5B841',   // golden sparkle / caramel
    'M': '#B6D7A8',   // matcha mint
    'T': '#D99B52',   // hamster / squirrel caramel fur
    'U': '#8AC4E8',   // sky blue
    'E': '#E8B474',   // soft tan
  };

  const SPRITES = {
    // =========================================================================
    // POMPOMPURIN ANIMATED POSES (24x24, 2 frames each)
    // =========================================================================

    purin_idle: [
      // Frame 0: Classic standing chubby Pompompurin with shy paws & wagging tail
      [
        '........................',
        '...........OO...........',
        '..........OBBO..........',
        '.......OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '...OOLLYYYYYYYYYYYYOO...',
        '..OYYOYYYYYYYYYYYYOYYO..',
        '.OYYOYYYYYYYYYYYYYYOYYO.',
        '.OYYOYYOYYYYYYYYOYYOYYO.',
        '.OYYOYPYYOYOOYOYYPYOYYO.',
        '.OYYOYYYYYOYYOYYYYYOYYO.',
        '..OOYYYYYYYYYYYYYYYYOO..',
        '...OYYYYYYYYYYYYYYYYO...',
        '..OYYYYOYYYYYYYYOYYYYO..',
        '..OYYYYYOOYYYYOOYYYYYOO.',
        '..OYYYYYYYYYYYYYYYYYSYSO',
        '..OSSSSYYYYYYYYYYSSSSOO.',
        '...OOSSYYYYYYYYYYSSOO...',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
      ],
      // Frame 1: Gentle squishy bounce, ears perk slightly, tail wags up!
      [
        '........................',
        '........................',
        '...........OO...........',
        '..........OBBO..........',
        '.......OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '..OOYLLYYYYYYYYYYYYYOO..',
        '.OYYYOYYYYYYYYYYYYOYYYO.',
        'OYYYOYYYYYYYYYYYYYYOYYYO',
        'OYYSOYYOYYYYYYYYOYYOSYYO',
        '.OOOYPYYYOYOOYOYYPYPOOO.',
        '...OYYYYYYOYYOYYYYYYO...',
        '..OYYYYYYYYYYYYYYYYYYO..',
        '..OYYYYOYYYYYYYYOYYYYOO.',
        '..OYYYYYOOYYYYOOYYYYSYSO',
        '..OYYYYYYYYYYYYYYYYYSOO.',
        '..OSSSSYYYYYYYYYYSSSSO..',
        '...OOSSYYYYYYYYYYSSOO...',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
      ],
    ],

    purin_happy: [
      // Frame 0: Arms raised joyfully, ^ ^ eyes, rosy cheeks, floating heart & sparkle
      [
        '........................',
        '..OO.OO....OO......W....',
        '.OPPPKPO..OBBO....WGW...',
        '.OPPPPPOOOOBBOOO...W....',
        '..OPPPOHHHBBBBDDDO......',
        '...OPOOHBBBBBBBBDOO.....',
        '....O..OOOOOOOOOOOO.....',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '...OOLLYYYYYYYYYYYYOO...',
        '..OYYOYYYYYYYYYYYYOYYO..',
        '.OYYOYYOYYYYYYYYOYYOYYO.',
        '.OYYOYOYOYYYYYYOYOYOYYO.',
        '.OYYOYPPYYOOOOYYPPYOYYO.',
        '..OOYYYYYYOPPOYYYYYYOO..',
        '.OOYYYYYYYYOOYYYYYYYYOO.',
        'OYYOYYYYYYYYYYYYYYYYOYYO',
        '.OO.OYYYYYYYYYYYYYYO.OO.',
        '....OYYYYYYYYYYYYYYOO...',
        '...OYYYYYYYYYYYYYYYYSYSO',
        '...OSSSYYYYYYYYYYSSSSOO.',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
        '........................',
      ],
      // Frame 1: Joyful 1px hop up with twinkling sparkles & waving arms!
      [
        '..OO.OO....OO......G....',
        '.OPPPKPO..OBBO....GWG...',
        '.OPPPPPOOOOBBOOO...G....',
        '..OPPPOHHHBBBBDDDO......',
        '...OPOOHBBBBBBBBDOO.....',
        '....O..OOOOOOOOOOOO.....',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '..OOYLLYYYYYYYYYYYYYOO..',
        '.OYYYOYYYYYYYYYYYYOYYYO.',
        'OYYYOYYOYYYYYYYYOYYOYYYO',
        '.OOYOYOYOYYYYYYOYOYOYOO.',
        '...OYYPPYYOOOOYYPPYYO...',
        '.OOYYYYYYYOPPOYYYYYYYOO.',
        'OYYOYYYYYYYOOYYYYYYYOYYO',
        'OYYOYYYYYYYYYYYYYYYYOYYO',
        '.OO.OYYYYYYYYYYYYYYO.OO.',
        '....OYYYYYYYYYYYYYYOO...',
        '...OYYYYYYYYYYYYYYYYSYSO',
        '...OSSSYYYYYYYYYYSSSSOO.',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
        '........................',
        '........................',
      ],
    ],

    purin_eat: [
      // Frame 0: Holding a jiggly caramel pudding, wide-eyed & open happy mouth
      [
        '........................',
        '...........OO...........',
        '..........OBBO..........',
        '.......OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '...OOLLYYYYYYYYYYYYOO...',
        '..OYYOYYYYYYYYYYYYOYYO..',
        '.OYYOYYOYYYYYYYYOYYOYYO.',
        '.OYYOYPYYYOOOOYYYPYOYYO.',
        '.OYYOYYYYOPPPPOYYYYOYYO.',
        '..OOYYYYYYOOOOYYYYYYOO..',
        '...OYYYYYOBBBBOYYYYYO...',
        '..OYYYYYOBBHHBBOYYYYYO..',
        '..OYYYYOYYYYYYSSOYYYYO..',
        '..OYYYOOWWWWWWWWOOYYYOO.',
        '..OYYYYOKKKKKKKKOYYYSYSO',
        '..OSSSSYOOOOOOOOYSSSSOO.',
        '...OOSSYYYYYYYYYYSSOO...',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
      ],
      // Frame 1: Happy ^ ^ munching cheeks with pudding lifted & golden sparkle!
      [
        '........................',
        '...........OO......G....',
        '..........OBBO....GWG...',
        '.......OOOBBBBOOO..G....',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '...OOLLYYYYYYYYYYYYOO...',
        '..OYYOYYOYYYYYYOYYOYYO..',
        '.OYYOYOYOYYYYYYOYOYOYYO.',
        '.OYYOYPPYYOOOOYYPPYOYYO.',
        '.OYYOYYYYYOOOOYYYYYOYYO.',
        '..OOYYYYYOBBBBOYYYYYOO..',
        '...OYYYYOBBHHBBOYYYYO...',
        '..OYYYYOYYYYYYSSOYYYYO..',
        '..OYYYOOWWWWWWWWOOYYYO..',
        '..OYYYYOKKKKKKKKOYYYYOO.',
        '..OYYYYYOOOOOOOOYYYYSYSO',
        '..OSSSSYYYYYYYYYYSSSSOO.',
        '...OOSSYYYYYYYYYYSSOO...',
        '....OYYSOOOOOOOOSYYO....',
        '.....OOO........OOO.....',
      ],
    ],

    purin_nap: [
      // Frame 0: Curled up cozy sleeping loaf with tiny Muffin hamster & floating Z
      [
        '........................',
        '........................',
        '........................',
        '................OOOO....',
        '................UUUO....',
        '..................UO....',
        '.................UO.....',
        '................UUUU....',
        '.....OO.........OOOO....',
        '....OBBO................',
        '..OOBBBBOO..............',
        '.OHHBBBBDDDO............',
        '..OOOOOOOOO.............',
        '.OLLLLYYYYYOOOO.........',
        'OLLLLYYYYYYYYYYOO..O.O..',
        'OYYOYYYYYYYYYYYYYOOOTO..',
        'OYYOYYOOYYYYYOOYYYOTETO.',
        'OYYOYPYYYYOOYYPYSSOCWCO.',
        'OYYOYYYYYYSSYYYYYSOCCCO.',
        '.OOYYYYSSSSSSSSSSYSOOO..',
        '..OYYYYYYYYYYYYYYYSO....',
        '...OOOOOOOOOOOOOOOO.....',
        '........................',
        '........................',
      ],
      // Frame 1: Cozy sleepy breath + Zz floating higher!
      [
        '........................',
        '..................OOOO..',
        '..................UUUO..',
        '....................UO..',
        '...................UO...',
        '..............OOO.UUUU..',
        '..............UUO.OOOO..',
        '...............UO.......',
        '..............UUU.......',
        '.....OO.......OOO.......',
        '....OBBO................',
        '..OOBBBBOO..............',
        '.OHHBBBBDDDO............',
        '..OOOOOOOOO.............',
        '.OLLLLYYYYYOOOO.........',
        'OLLLLYYYYYYYYYYOO..O.O..',
        'OYYOYYYYYYYYYYYYYOOOTO..',
        'OYYOYYOOYYYYYOOYYYOTETO.',
        'OYYOYPYYYYOOYYPYSSOCWCO.',
        'OYYOYYYYYYSSYYYYYSOCCCO.',
        '.OOYYYYSSSSSSSSSSYSOOO..',
        '..OYYYYYYYYYYYYYYYSO....',
        '...OOOOOOOOOOOOOOOO.....',
        '........................',
      ],
    ],

    purin_aerobics: [
      // Frame 0: Left paw stretched high, right paw out, ears flying up, hopping!
      [
        '........................',
        '...........OO...........',
        '..........OBBO....W.....',
        '.......OOOBBBBOOO.GW....',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '..OO..OOOOOOOOOOOO..OO..',
        '.OYYOOLLLLYYYYYYYSOOYYO.',
        'OYYYYOLLLLYYYYYYYYOYYYYO',
        '.OOOOYYYYYYYYYYYYYYOOOO.',
        '....OYYOYYYYYYYYOYYO....',
        '....OYYPYOYOOYOYPYYO....',
        '.OO.OYYYYYOYYOYYYYYO....',
        'OYYO.OYYYYYYYYYYYO......',
        '.OYYOOYYYYYYYYYYYOOOO...',
        '..OYYYYYYYYYYYYYYYYYYO..',
        '...OYYYYYYYYYYYYYYOOO...',
        '...OYYYYYYYYYYYYYOO.....',
        '...OSSSYYYYYYYYYYSSOO...',
        '....OOYYYYYYYYYYOYYSO...',
        '....OYYSOOOOOOOO.OOO....',
        '.....OOO................',
        '........................',
        '........................',
      ],
      // Frame 1: Right paw stretched high, left paw out, ears flying, opposite hop!
      [
        '........................',
        '...........OO...........',
        '.....W....OBBO..........',
        '....WG.OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '..OO..OOOOOOOOOOOO..OO..',
        '.OYYOOLLLLYYYYYYYSOOYYO.',
        'OYYYYOLLLLYYYYYYYYOYYYYO',
        '.OOOOYYYYYYYYYYYYYYOOOO.',
        '....OYYOYYYYYYYYOYYO....',
        '....OYYPYOYOOYOYPYYO....',
        '....OYYYYYOYYOYYYYYO.OO.',
        '......OYYYYYYYYYYO.OYYO.',
        '...OOOOYYYYYYYYYYOOYYO..',
        '..OYYYYYYYYYYYYYYYYYO...',
        '...OOOYYYYYYYYYYYYYO....',
        '.....OOYYYYYYYYYYYYO....',
        '...OOSSYYYYYYYYYYSSO....',
        '...OSYYOYYYYYYYYYYOO....',
        '....OOO.OOOOOOOOSYYO....',
        '................OOO.....',
        '........................',
        '........................',
      ],
    ],

    purin_walk: [
      // Frame 0: Lively waddling step (left foot forward, right foot back, jaunty beret)
      [
        '........................',
        '...........OO...........',
        '..........OBBO..........',
        '.......OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '...OOLLYYYYYYYYYYYYOO...',
        '..OYYOYYYYYYYYYYYYOYYO..',
        '.OYYOYYYYOYYYYYYOYYOYYO.',
        '.OYYOYYYPYYOYOOYPYYOYYO.',
        '.OYYOYYYYYYYOOYYYYYOYYO.',
        '..OOYYYYYYYYYYYYYYYYOO..',
        '...OYYYYYYYYYYYYYYYYO...',
        '..OYYYYOYYYYYYYYOYYYYO..',
        '.OYYOYYYYYYYYYYYYYYOYYO.',
        '..OO.OYYYYYYYYYYYYO.OOO.',
        '..OO.OSSSYYYYYYSSSO.SYSO',
        '....OYYYYSOOOOOOYYYYSOO.',
        '...OYYYSO......OYYYSO...',
        '....OOOO........OOOO....',
        '........................',
      ],
      // Frame 1: Opposite mid-stride bounce (1px higher, feet tucked mid-step!)
      [
        '...........OO...........',
        '..........OBBO..........',
        '.......OOOBBBBOOO.......',
        '......OHHHBBBBDDDO......',
        '.....OOHBBBBBBBBDOO.....',
        '......OOOOOOOOOOOO......',
        '.....OLLLLYYYYYYYSO.....',
        '....OLLLLYYYYYYYYYSO....',
        '..OOYLLYYYYYYYYYYYYYOO..',
        '.OYYYOYYYYYYYYYYYYOYYYO.',
        'OYYYOYYYYOYYYYYYOYYOYYYO',
        '.OOYOYYYPYYOYOOYPYYOYOO.',
        '...OYYYYYYYYOOYYYYYYO...',
        '...OYYYYYYYYYYYYYYYYO...',
        '..OYYYYYOYYYYYYOYYYYYO..',
        '..OYYYYYYOYYYYOYYYYYYOO.',
        '..OYYYYYYYYYYYYYYYYYSYSO',
        '..OSSSYYYYYYYYYYYSSSSOO.',
        '...OOSSYYYYYYYYYYSSOO...',
        '.....OYYSOOOOOOSYYO.....',
        '......OOYYO..OYYOO......',
        '.......OOO....OOO.......',
        '........................',
        '........................',
      ],
    ],

    // =========================================================================
    // TEAM PURIN FRIEND PORTRAITS (16x16, 2 frames each)
    // =========================================================================

    friend_purin: [
      // Frame 0: Pompompurin close-up portrait with signature brown beret
      [
        '.......OO.......',
        '......OBBO......',
        '....OOBBBBOO....',
        '...OHHBBBBDDO...',
        '....OOOOOOOO....',
        '...OLLLLYYYSO...',
        '..OOLLYYYYYYOO..',
        '.OYYOYYYYYYOYYO.',
        'OYYOYOYYYYOYOYYO',
        'OYYOPYYOOYYPOYYO',
        'OYYOYYOYYOYYOYYO',
        '.OOYYYYYYYYYYOO.',
        '..OYYYYYYYYYYO..',
        '..OSSSYYYYSSSO..',
        '...OOOOOOOOOO...',
        '................',
      ],
      // Frame 1: Happy rosy smile portrait
      [
        '.......OO.......',
        '......OBBO......',
        '....OOBBBBOO....',
        '...OHHBBBBDDO...',
        '....OOOOOOOO....',
        '...OLLLLYYYSO...',
        '..OOLLYYYYYYOO..',
        '.OYYOYYYYYYOYYO.',
        'OYYOYOYYYYOYOYYO',
        'OYYOPPYOOYPPOYYO',
        'OYYOYYYPPYYYOYYO',
        '.OOYYYYYYYYYYOO.',
        '..OYYYYYYYYYYO..',
        '..OSSSYYYYSSSO..',
        '...OOOOOOOOOO...',
        '................',
      ],
    ],

    friend_muffin: [
      // Frame 0: Muffin the chubby golden hamster
      [
        '................',
        '..OOO......OOO..',
        '.OTPPTOOOOTPPTO.',
        '.OTTTTTTTTTTTTO.',
        '..OTTEEEEEETTO..',
        '.OTTEEEEEEEETTO.',
        '.OTEOEEEEEEOETO.',
        '.OTEPCEOOECPETO.',
        '.OTCCWWWWWWCCTO.',
        '.OCCCWWWWWWCCCO.',
        '..OCWWOYYOWWCO..',
        '..OCWWWWWWWWCO..',
        '...OCWWWWWWCO...',
        '....OOCCCCOO....',
        '.....OO..OO.....',
        '................',
      ],
      // Frame 1: Muffin happy cheek wiggle
      [
        '................',
        '..OOO......OOO..',
        '.OTPPTOOOOTPPTO.',
        '.OTTTTTTTTTTTTO.',
        '..OTTEEEEEETTO..',
        '.OTTEEEEEEEETTO.',
        '.OTEOEEEEEEOETO.',
        '.OTPPCEOOECPPTO.',
        'OTCCCWWWWWWCCCTO',
        '.OCCCWWWWWWCCCO.',
        '..OCWWOYYOWWCO..',
        '..OCWWWWWWWWCO..',
        '...OCWWWWWWCO...',
        '....OOCCCCOO....',
        '.....OO..OO.....',
        '................',
      ],
    ],

    friend_scone: [
      // Frame 0: Scone the sweet mouse with big round ears & pink nose
      [
        '.OOOO......OOOO.',
        'OEEKKO....OKKEEO',
        'OEKKKO.OO.OKKKEO',
        'OEKKKOECCOOKKKEO',
        '.OOOOECECCEOOOO.',
        '...OCCCCCCCCO...',
        '..OCCCCCCCCCCO..',
        '..OCCOCCCCOCCO..',
        '..OCPCCPPCCPCO..',
        '..OCCCCOOCCCCO..',
        '...OCCCCCCCCO...',
        '...OCWWWWWWCO...',
        '....OCWWWWCO....',
        '....OOCCCCOO....',
        '.....OO..OO.....',
        '................',
      ],
      // Frame 1: Scone ear wiggle & sparkle
      [
        '................',
        '.OOOO......OOOO.',
        'OEEKKO.OO.OKKEEO',
        'OEKKKOECCOOKKKEO',
        'OEKKKECECCEKKEEO',
        '.OOOOCCCCCCOOOO.',
        '..OCCCCCCCCCCO..',
        '..OCCOCCCCOCCO..',
        '..OCPCCPPCCPCO..',
        '..OCCCCOOCCCCO..',
        '...OCCCCCCCCO...',
        '...OCWWWWWWCO...',
        '....OCWWWWCO....',
        '....OOCCCCOO....',
        '.....OO..OO.....',
        '................',
      ],
    ],

    friend_bagel: [
      // Frame 0: Bagel the squirrel with fluffy curled tail
      [
        '................',
        '..OO....OO..OOO.',
        '.OTTO..OTTOOTBTO',
        '.OTETOOTETOTTBBO',
        '..OTTTTTTO.OTBBO',
        '.OTTEEEETTOOTBBO',
        '.OTEOEEOETOTTBBO',
        '.OTEPCCPETOTBBTO',
        '.OCCCWWCCCOOTTO.',
        '..OCWWWWCOOTTO..',
        '..OCWWWWCOTTO...',
        '..OTWWWWCTTO....',
        '...OTTTTTTO.....',
        '....OOTTOO......',
        '.....OO.OO......',
        '................',
      ],
      // Frame 1: Bagel tail bob & happy wink
      [
        '............OOO.',
        '..OO....OO.OTBTO',
        '.OTTO..OTTOOTBBO',
        '.OTETOOTETOTTBBO',
        '..OTTTTTTO.OTBBO',
        '.OTTEEEETTOOTBTO',
        '.OTEOEEOETOTBTO.',
        '.OTEPCCPETOTTO..',
        '.OCCCWWCCCOOO...',
        '..OCWWWWCOTTO...',
        '..OCWWWWCTTO....',
        '..OTWWWWCTTO....',
        '...OTTTTTTO.....',
        '....OOTTOO......',
        '.....OO.OO......',
        '................',
      ],
    ],

    friend_macaroon: [
      // Frame 0: Macaroon the pastel cream retriever with pink bow ribbon
      [
        '....OO....OO....',
        '...OPKO..OKPO...',
        '...OPPKOOPKPO...',
        '....OOOPROOO....',
        '...OLLLLLLLLO...',
        '..OOLLLLLLLLOO..',
        '.OLLOLLLLLLOLLO.',
        'OLLOLLLLLLLLOLLO',
        'OLLOLOLLLLOLOLLO',
        'OLLOPLLOOLLPOLLO',
        'OYYOLLLLLLLLOYYO',
        '.OOLLLLLLLLLLOO.',
        '..OLLLLLLLLLLO..',
        '..OYYYLLLLYYYO..',
        '...OOOOOOOOOO...',
        '................',
      ],
      // Frame 1: Macaroon sparkling bow & happy blush
      [
        '....OO.W..OO....',
        '...OPKOWWOKPO...',
        '...OPPKOOPKPO...',
        '....OOOPROOO....',
        '...OLLLLLLLLO...',
        '..OOLLLLLLLLOO..',
        '.OLLOLLLLLLOLLO.',
        'OLLOLLLLLLLLOLLO',
        'OLLOLOLLLLOLOLLO',
        'OLLOPPLOOLPPOLLO',
        'OYYOLLLPPLLLOYYO',
        '.OOLLLLLLLLLLOO.',
        '..OLLLLLLLLLLO..',
        '..OYYYLLLLYYYO..',
        '...OOOOOOOOOO...',
        '................',
      ],
    ],

    friend_custard: [
      // Frame 0: Custard the fluffy little yellow bird
      [
        '................',
        '.......OO.......',
        '......OYYO......',
        '.....OOYYOO.....',
        '....OLLLLYYO....',
        '...OLLLLYYYYO...',
        '...OYYOYYOYYO...',
        '...OYPYGGYPYO...',
        '..OOYYYYYYYYOO..',
        '.OYYOYYYYYYOYYO.',
        '.OYYOYYYYYYOYYO.',
        '..OOYYYYYYYYOO..',
        '...OSSSYYSSSO...',
        '....OOOOOOOO....',
        '.....OG..GO.....',
        '....OOO..OOO....',
      ],
      // Frame 1: Custard happy flapping wings!
      [
        '.......OO.......',
        '......OYYO......',
        '.....OOYYOO.....',
        '....OLLLLYYO....',
        '...OLLLLYYYYO...',
        '.OOOYYOYYOYYOOO.',
        'OYYOYPYGGYPYOYYO',
        '.OOYYYYYYYYYYOO.',
        '..OYYYYYYYYYYO..',
        '..OYYYYYYYYYYO..',
        '...OSSSYYSSSO...',
        '....OOOOOOOO....',
        '.....OG..GO.....',
        '....OOO..OOO....',
        '................',
        '................',
      ],
    ],

    // =========================================================================
    // CAFÉ MENU TREATS (16x16, 2 frames each)
    // =========================================================================

    food_pudding: [
      // Frame 0: Classic jiggly caramel custard pudding on pink/white saucer
      [
        '................',
        '................',
        '.....OOOOOO.....',
        '....OBBHHHBO....',
        '...OBBBBBDDDO...',
        '...OBDBBBDBDO...',
        '...OOBOOOBBOO...',
        '..OLLLLYYYYSSO..',
        '..OLLLLYYYYSSO..',
        '..OYYYYYYYYSSO..',
        '.OOYYYYYYYYSSOO.',
        'OWWWWWWWWWWWWWWO',
        'OKKKKKKKKKKKKKKO',
        '.OOPPPPPPPPPPOO.',
        '...OOOOOOOOOO...',
        '................',
      ],
      // Frame 1: Cute 1px jiggle + golden sparkle!
      [
        '.............G..',
        '............GWG.',
        '......OOOOOO.G..',
        '.....OBBHHHBO...',
        '....OBBBBBDDDO..',
        '....OBDBBBDBDO..',
        '...OOBOOOBBOO...',
        '..OLLLLYYYYSSO..',
        '..OLLLLYYYYSSO..',
        '..OYYYYYYYYSSO..',
        '.OOYYYYYYYYSSOO.',
        'OWWWWWWWWWWWWWWO',
        'OKKKKKKKKKKKKKKO',
        '.OOPPPPPPPPPPOO.',
        '...OOOOOOOOOO...',
        '................',
      ],
    ],

    food_parfait: [
      // Frame 0: Pink sundae parfait with pudding, whipped cream & red cherry
      [
        '........OM......',
        '......OOOM......',
        '.....ORRWRO.....',
        '.....ORRRRO.....',
        '....OOWWWWOO....',
        '...OWWWWWWWWO...',
        '...OOBBHHBBOO...',
        '...OLLLLYYSSO...',
        '..OKKYYYYYYKKO..',
        '..OKPPPPPPPPKO..',
        '...OKKWWWWKKO...',
        '....OKPPPPKO....',
        '.....OKKKKO.....',
        '......OKKO......',
        '....OOKKKKOO....',
        '....OOOOOOOO....',
      ],
      // Frame 1: Twinkling sparkle on parfait
      [
        '..W.....OM......',
        '.WGW..OOOM......',
        '..W..ORRWRO.....',
        '.....ORRRRO.....',
        '....OOWWWWOO....',
        '...OWWWWWWWWO...',
        '...OOBBHHBBOO...',
        '...OLLLLYYSSO...',
        '..OKKYYYYYYKKO..',
        '..OKPPPPPPPPKO..',
        '...OKKWWWWKKO...',
        '....OKPPPPKO....',
        '.....OKKKKO.....',
        '......OKKO......',
        '....OOKKKKOO....',
        '....OOOOOOOO....',
      ],
    ],

    food_pancakes: [
      // Frame 0: Stack of golden butter pancakes with melting butter & syrup
      [
        '................',
        '......OOOO......',
        '.....OLLLLOO....',
        '...OOOYYYYOOO...',
        '..OEEOBBBBOEEO..',
        '..OGGBBHHBBGGO..',
        '..OOTBBOOBBTOO..',
        '..OEEBGGGGEEEO..',
        '..OGGBGGGGGGGO..',
        '..OOTTTTTTTTOO..',
        '.OWOEEEEEEEEOWO.',
        'OWWWGGGGGGGGWWWO',
        'OUUWWWWWWWWWWUUO',
        '.OOUUUUUUUUUUOO.',
        '...OOOOOOOOOO...',
        '................',
      ],
      // Frame 1: Warm steam wisps rising
      [
        '....W......W....',
        '...W..OOOO..W...',
        '.....OLLLLOO....',
        '...OOOYYYYOOO...',
        '..OEEOBBBBOEEO..',
        '..OGGBBHHBBGGO..',
        '..OOTBBOOBBTOO..',
        '..OEEBGGGGEEEO..',
        '..OGGBGGGGGGGO..',
        '..OOTTTTTTTTOO..',
        '.OWOEEEEEEEEOWO.',
        'OWWWGGGGGGGGWWWO',
        'OUUWWWWWWWWWWUUO',
        '.OOUUUUUUUUUUOO.',
        '...OOOOOOOOOO...',
        '................',
      ],
    ],

    food_milktea: [
      // Frame 0: Caramel milk tea cup with beret foam art & striped pink straw
      [
        '..........OPO...',
        '.........OWO....',
        '........OPO.....',
        '....OO.OWO......',
        '...OBBOOO.......',
        '..OOBBBBOO......',
        '.OWWHBBDDWWOO...',
        '.OWWCEEEECWWOO..',
        '.OWWCCCCCCWWOWO.',
        '.OKKCCCCCCKKOWO.',
        '.OKKPPPPPPKKOO..',
        '..OKPPPPPPKO....',
        '..OKKKKKKKKO....',
        '...OOKKKKOO.....',
        '....OOOOOO......',
        '................',
      ],
      // Frame 1: Cozy sparkle aroma
      [
        '..W.......OPO...',
        '.WGW.....OWO....',
        '..W.....OPO.....',
        '....OO.OWO......',
        '...OBBOOO.......',
        '..OOBBBBOO......',
        '.OWWHBBDDWWOO...',
        '.OWWCEEEECWWOO..',
        '.OWWCCCCCCWWOWO.',
        '.OKKCCCCCCKKOWO.',
        '.OKKPPPPPPKKOO..',
        '..OKPPPPPPKO....',
        '..OKKKKKKKKO....',
        '...OOKKKKOO.....',
        '....OOOOOO......',
        '................',
      ],
    ],

    food_shortcake: [
      // Frame 0: Triangular Japanese strawberry shortcake slice
      [
        '................',
        '......OMMO......',
        '.....ORRWRO.....',
        '.....ORRRRO.....',
        '....OOWWWWOO....',
        '...OWWWWWWWWO...',
        '..OWWWWWWWWWWO..',
        '..OYYYYYYYYYYO..',
        '..OWWPPPRPPWWO..',
        '..OYYYYYYYYYYO..',
        '..OSSSSSSSSSSO..',
        '.OWWWWWWWWWWWWO.',
        '.OKKKKKKKKKKKKO.',
        '..OOOOOOOOOOOO..',
        '................',
        '................',
      ],
      // Frame 1: Berry sparkle!
      [
        '............G...',
        '......OMMO.GWG..',
        '.....ORRWRO.G...',
        '.....ORRRRO.....',
        '....OOWWWWOO....',
        '...OWWWWWWWWO...',
        '..OWWWWWWWWWWO..',
        '..OYYYYYYYYYYO..',
        '..OWWPPPRPPWWO..',
        '..OYYYYYYYYYYO..',
        '..OSSSSSSSSSSO..',
        '.OWWWWWWWWWWWWO.',
        '.OKKKKKKKKKKKKO.',
        '..OOOOOOOOOOOO..',
        '................',
        '................',
      ],
    ],

    food_milk: [
      // Frame 0: Retro glass bottle of warm honey milk with pink ribbon/cap
      [
        '.....OOOOOO.....',
        '.....OPPPPO.....',
        '.....ORRRRO.....',
        '......OUUO......',
        '....OOPPPPOO....',
        '....OPRWWPRO....',
        '.....OULLO......',
        '....OUWLLLO.....',
        '...OUWLLLLYO....',
        '...OUWLLLLYO....',
        '...OUWYYYYYO....',
        '...OUWYYYYSO....',
        '...OUUYYYYSO....',
        '....OUUUUOO.....',
        '.....OOOO.......',
        '................',
      ],
      // Frame 1: Glass sheen sparkle!
      [
        '.....OOOOOO..W..',
        '.....OPPPPO.WGW.',
        '.....ORRRRO..W..',
        '......OUUO......',
        '....OOPPPPOO....',
        '....OPRWWPRO....',
        '.....OULLO......',
        '....OUWLLLO.....',
        '...OUWLLLLYO....',
        '...OUWLLLLYO....',
        '...OUWYYYYYO....',
        '...OUWYYYYSO....',
        '...OUUYYYYSO....',
        '....OUUUUOO.....',
        '.....OOOO.......',
        '................',
      ],
    ],

    // =========================================================================
    // ICONS & GAME PICKUPS (16x16, 2 frames each)
    // =========================================================================

    icon_heart: [
      // Frame 0: Chunky glossy pink pixel heart
      [
        '................',
        '..OOOO....OOOO..',
        '.OPKKPO..OPPPPO.',
        'OPKWWPPPOPPPPPPO',
        'OPKWPPPPPPPPPPPO',
        'OPPPPPPPPPPPPPPO',
        'OPPPPPPPPPPPPPRO',
        '.OPPPPPPPPPPPRO.',
        '..OPPPPPPPPPRO..',
        '...OPPPPPPPRO...',
        '....OPPPPPRO....',
        '.....OPPPPO.....',
        '......OPPO......',
        '.......OO.......',
        '................',
        '................',
      ],
      // Frame 1: Gentle pulse bounce
      [
        '..OOOO....OOOO..',
        '.OPKKPO..OPPPPO.',
        'OPKWWPPPOPPPPPPO',
        'OPKWPPPPPPPPPPPO',
        'OPPPPPPPPPPPPPPO',
        'OPPPPPPPPPPPPPRO',
        '.OPPPPPPPPPPPRO.',
        '..OPPPPPPPPPRO..',
        '...OPPPPPPPRO...',
        '....OPPPPPRO....',
        '.....OPPPPO.....',
        '......OPPO......',
        '.......OO.......',
        '................',
        '................',
        '................',
      ],
    ],

    icon_star: [
      // Frame 0: Plump golden kawaii star
      [
        '.......OO.......',
        '......OLLO......',
        '......OYYO......',
        '.....OLYYGO.....',
        '.OOOOOYYYGGOOOO.',
        'OLLLLYYYYYGGGGGO',
        '.OYYYYYYYYGGGGO.',
        '..OYYYYYYYGGGO..',
        '...OYYYYYYGGO...',
        '...OYYYYYYGGO...',
        '..OYYYYOOYGGGO..',
        '..OYYGO..OGGGO..',
        '.OYYGO....OGGGO.',
        '.OOOO......OOOO.',
        '................',
        '................',
      ],
      // Frame 1: Twinkling golden sparkle burst
      [
        '..W....OO....W..',
        '......OLLO......',
        '......OWYO......',
        '.....OLWYGO.....',
        '.OOOOOYYYGGOOOO.',
        'OLLLLWYYYYGGGGGO',
        '.OYYYYYYYYGGGGO.',
        '..OYYYYYYYGGGO..',
        '...OYYYYYYGGO...',
        '...OYYYYYYGGO...',
        '..OYYYYOOYGGGO..',
        '..OYYGO..OGGGO..',
        '.OYYGO....OGGGO.',
        '.OOOO..W...OOOO.',
        '......WGW.......',
        '.......W........',
      ],
    ],

    icon_shoe: [
      // Frame 0: Cute tiny brown loafer/sneaker (Purin's favorite hidden treasure!)
      [
        '................',
        '................',
        '................',
        '....OOOOOO......',
        '...OBBHHBBO.....',
        '...OBBBBBBO.....',
        '...OBBWBBBOO....',
        '...OBBBWBBBBOO..',
        '..OBBBBBBBHHBBO.',
        '.OBBBBBBBBBBBDBO',
        '.OBBBBBDDDDDDDDO',
        '.OCCCCCCCCCCCCCO',
        '..OOOOOOOOOOOOO.',
        '................',
        '................',
        '................',
      ],
      // Frame 1: Playful 1px hop with sparkle!
      [
        '................',
        '.............G..',
        '....OOOOOO..GWG.',
        '...OBBHHBBO..G..',
        '...OBBBBBBO.....',
        '...OBBWBBBOO....',
        '...OBBBWBBBBOO..',
        '..OBBBBBBBHHBBO.',
        '.OBBBBBBBBBBBDBO',
        '.OBBBBBDDDDDDDDO',
        '.OCCCCCCCCCCCCCO',
        '..OOOOOOOOOOOOO.',
        '................',
        '................',
        '................',
        '................',
      ],
    ],

    icon_beret: [
      // Frame 0: Pompompurin's signature caramel beret with golden sparkle
      [
        '................',
        '...........G....',
        '.......OO.GWG...',
        '......OBBO.G....',
        '....OOBBBBOO....',
        '..OOHHHBBBBBOO..',
        '.OHHHHBBBBBBBDO.',
        'OHHHBBBBBBBBBDDO',
        'OOBBBBBBBBBBBDOO',
        '.OOBBDDDDDDDDOO.',
        '..OOOOOOOOOOOO..',
        '................',
        '................',
        '................',
        '................',
        '................',
      ],
      // Frame 1: Sparkling twinkle + slight tilt
      [
        '...........W....',
        '..........WGW...',
        '.......OO..W....',
        '......OBBO......',
        '....OOBBBBOO....',
        '..OOHHHBBBBBOO..',
        '.OHHHHBBBBBBBDO.',
        'OHHHBBBBBBBBBDDO',
        'OOBBBBBBBBBBBDOO',
        '.OOBBDDDDDDDDOO.',
        '..OOOOOOOOOOOO..',
        '..G.............',
        '.GWG............',
        '..G.............',
        '................',
        '................',
      ],
    ],

    icon_clock: [
      // Frame 0: Retro ringing red alarm clock (obstacle in Pudding Catch!)
      [
        '................',
        '..OOOO....OOOO..',
        '.OGGGGOOOOGGGGO.',
        '.OGGGORRRRGGGGO.',
        '..OOORWWWWROOO..',
        '...ORWWOWWWRO...',
        '..ORWWWOWWWWRO..',
        '..ORWWWOOWWWRO..',
        '..ORWWWWWWWWRO..',
        '..ORWWWWWWWWRO..',
        '...ORWWWWWWRO...',
        '....ORRRRRRO....',
        '...OOROOOOORO...',
        '..OGGO....OGGO..',
        '..OOO......OOO..',
        '................',
      ],
      // Frame 1: Ringing vibration lines + tilted bells!
      [
        '.O..OO....OO..O.',
        'O.OGGGGOOGGGGO.O',
        '.OGGGORRRRGGGGO.',
        '..OOORWWWWROOO..',
        '...ORWWOWWWRO...',
        '..ORWWWOWWWWRO..',
        '..ORWWWOOWWWRO..',
        '..ORWWWWWWWWRO..',
        '..ORWWWWWWWWRO..',
        '...ORWWWWWWRO...',
        '....ORRRRRRO....',
        '...OOROOOOORO...',
        '..OGGO....OGGO..',
        '..OOO......OOO..',
        '................',
        '................',
      ],
    ],

    icon_cherry: [
      // Frame 0: Cute twin glossy cherries with matcha green stem & leaf
      [
        '................',
        '........OOOO....',
        '.......OMMMMO...',
        '......OMMMMMO...',
        '.....OMO.OOO....',
        '....OMO.OMO.....',
        '...OMO...OMO....',
        '..OOOM...MOOO...',
        '.ORWWRO.ORWWRO..',
        'ORWWRRRORWWRRRO.',
        'ORRRRRRORRRRRRO.',
        'ORRRRRRORRRRRRO.',
        '.ORRRRO..ORRRRO.',
        '..OOOO....OOOO..',
        '................',
        '................',
      ],
      // Frame 1: Gentle swaying twin cherries
      [
        '................',
        '.........OOOO...',
        '........OMMMMO..',
        '.......OMMMMMO..',
        '......OMO.OOO...',
        '.....OMO.OMO....',
        '....OMO...OMO...',
        '...OOOM...MOOO..',
        '..ORWWRO.ORWWRO.',
        '.ORWWRRRORWWRRRO',
        '.ORRRRRRORRRRRRO',
        '.ORRRRRRORRRRRRO',
        '..ORRRRO..ORRRRO',
        '...OOOO....OOOO.',
        '................',
        '................',
      ],
    ],
  };

  // ===========================================================================
  // INTERNAL HELPERS & CACHE
  // ===========================================================================

  const dataUrlCache = Object.create(null);

  function getFrame(spriteKey, frameIndex) {
    const frames = SPRITES[spriteKey];
    if (!frames || !frames.length) {
      return null;
    }
    const idx = Number.isFinite(frameIndex) ? Math.floor(frameIndex) : 0;
    const wrapped = ((idx % frames.length) + frames.length) % frames.length;
    return frames[wrapped];
  }

  // ===========================================================================
  // RENDERING API
  // ===========================================================================

  /**
   * Draw a sprite directly onto a 2D canvas context.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} spriteKey
   * @param {number} x - Top-left X coordinate
   * @param {number} y - Top-left Y coordinate
   * @param {number} pixelSize - Size of each sprite pixel in canvas pixels
   * @param {number} [frameIndex=0]
   * @param {boolean} [flipX=false]
   */
  function drawSprite(ctx, spriteKey, x, y, pixelSize, frameIndex, flipX) {
    const frame = getFrame(spriteKey, frameIndex || 0);
    if (!ctx || !frame || !frame.length) return;

    const scale = pixelSize > 0 ? pixelSize : 1;
    const rows = frame.length;
    const cols = frame[0].length;
    const shouldFlip = Boolean(flipX);

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    for (let r = 0; r < rows; r++) {
      const row = frame[r];
      const py0 = Math.floor(y + r * scale);
      const py1 = Math.floor(y + (r + 1) * scale);
      const ph = Math.max(1, py1 - py0);

      for (let c = 0; c < cols; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const color = PALETTE[ch];
        if (!color) continue;

        const drawCol = shouldFlip ? (cols - 1 - c) : c;
        const px0 = Math.floor(x + drawCol * scale);
        const px1 = Math.floor(x + (drawCol + 1) * scale);
        const pw = Math.max(1, px1 - px0);

        ctx.fillStyle = color;
        ctx.fillRect(px0, py0, pw, ph);
      }
    }

    ctx.restore();
  }

  /**
   * Render a crisp sprite onto a target canvas (resizing or centering cleanly).
   * @param {HTMLCanvasElement} canvas
   * @param {string} spriteKey
   * @param {number} [frameIndex=0]
   * @param {Object} [options={}] - { padding, pixelSize, bgColor, flipX, resize }
   */
  function renderToCanvas(canvas, spriteKey, frameIndex, options) {
    const frame = getFrame(spriteKey, frameIndex || 0);
    if (!canvas || !frame || !frame.length) return canvas;

    const opts = options || {};
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding) : 0;
    const flipX = Boolean(opts.flipX);
    const bgColor = opts.bgColor || null;

    const rows = frame.length;
    const cols = frame[0].length;

    let pixelSize = Number.isFinite(opts.pixelSize) && opts.pixelSize > 0 ? opts.pixelSize : null;

    const isDefaultCanvas =
      (canvas.width === 300 && canvas.height === 150) ||
      canvas.width === 0 ||
      canvas.height === 0;

    if (pixelSize !== null) {
      const targetW = Math.ceil(cols * pixelSize + padding * 2);
      const targetH = Math.ceil(rows * pixelSize + padding * 2);
      const shouldResize =
        opts.resize === true ||
        (opts.resize !== false && (isDefaultCanvas || targetW > canvas.width || targetH > canvas.height));

      if (shouldResize) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    } else {
      const availW = Math.max(1, canvas.width - padding * 2);
      const availH = Math.max(1, canvas.height - padding * 2);
      pixelSize = Math.max(1, Math.floor(Math.min(availW / cols, availH / rows)));
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const drawW = cols * pixelSize;
    const drawH = rows * pixelSize;
    const offsetX = Math.floor((canvas.width - drawW) / 2);
    const offsetY = Math.floor((canvas.height - drawH) / 2);

    drawSprite(ctx, spriteKey, offsetX, offsetY, pixelSize, frameIndex || 0, flipX);
    return canvas;
  }

  /**
   * Generate a crisp PNG data URL for a sprite (cached for reuse).
   * @param {string} spriteKey
   * @param {number} [scale=4]
   * @param {number} [frameIndex=0]
   * @param {Object} [options={}] - Optional { padding, bgColor, flipX }
   * @returns {string}
   */
  function toDataURL(spriteKey, scale, frameIndex, options) {
    const frame = getFrame(spriteKey, frameIndex || 0);
    if (!frame || !frame.length) return '';

    const s = Number.isFinite(scale) && scale > 0 ? scale : 4;
    const idx = Number.isFinite(frameIndex) ? Math.floor(frameIndex) : 0;
    const opts = options || {};
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding) : 0;
    const bgColor = opts.bgColor || '';
    const flipX = Boolean(opts.flipX);

    const cacheKey = `${spriteKey}|${s}|${idx}|${padding}|${bgColor}|${flipX ? 1 : 0}`;
    if (dataUrlCache[cacheKey]) {
      return dataUrlCache[cacheKey];
    }

    const rows = frame.length;
    const cols = frame[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(cols * s + padding * 2);
    canvas.height = Math.ceil(rows * s + padding * 2);

    renderToCanvas(canvas, spriteKey, idx, {
      pixelSize: s,
      padding,
      bgColor: bgColor || null,
      flipX,
      resize: true,
    });

    const url = canvas.toDataURL('image/png');
    dataUrlCache[cacheKey] = url;
    return url;
  }

  global.PurinSprites = {
    PALETTE,
    SPRITES,
    drawSprite,
    renderToCanvas,
    toDataURL,
  };
})(typeof window !== 'undefined' ? window : globalThis);
