// The word list Echo Words plays with: common English words, 3 8 letters, written out
// here hand. A trie over them answers "is this a word?" and "could this prefix become
// one?", which the board solver and the hint finder both use.

const WORDS_TEXT = `
able about above act add age ago aid aim air ale all also and ant ape apt arc are arm art ash ask ate atom awake award aware awful axis acid acre actor acute adapt admit adopt adult affair affect afraid after again agent agree ahead alarm album alert alike alive allow almost alone along aloud alpha already alter always amount amuse anchor ancient anger angle angry animal ankle answer antique anxious apart appeal appear apple apply april apron arena argue arise army around arrange arrest arrive arrow artist ashamed asleep aspect assess asset assign assist assume assure athlete atlas attach attack attempt attend august aunt author autumn avenue average avoid away
back bad bag bake ball band bank bar bare bark barn base bash basic bath bay beach bead beak beam bean bear beard beast beat beauty beef beer before beg begin behind being bell belong below belt bench bend bent berry best bet better beyond big bill bind bird birth bit bite black blade blame blank blast blaze bleed blend bless blind block blood blow blue board boat body boil bold bolt bomb bond bone book boost boot border born borrow boss both bother bottle bottom bound bowl box boy brain branch brave bread break breath breeze brick bridge brief bright bring broad broke brook broom brother brown brush bubble bucket budget bug build bulb bulk bull bump bunch burn burst bury bus bush busy but buy buzz 
cab cage cake call calm came camp can canal cap cape car card care career carry cart case cash cast cat catch cattle cause cease cell cent center chain chair chalk chance change chaos chapter charge chart chase cheap check cheek cheese chef chest chief child chill chip choice choose chop church circle cite city civil claim class clay clean clear clerk clever click cliff climb clock close cloth cloud club clue coach coal coast coat code coffee coin cold collar collect college color comb come comfort comic command comment common company compare compete complete complex compose computer concert conduct confirm congress connect consider consist constant contact contain content contest context control cook cool cope copy core corn corner correct cost cotton couch cough could count county couple course court cousin cover crack craft crash crazy cream create credit creek crew crime crisis crisp critic crop cross crowd crown crucial cruel crush cry culture cup cure curious current curtain curve custom cut cute cycle
dad daily dairy damage damp dance dare dark data date dawn day dead deal dear death debate debt decade decide deck declare deep deer defeat defend define degree delay deliver demand demo dense deny depart depend deposit depth deputy derive describe desert design desk despite detail detect develop device devote diagram dial diamond diary dice did die diet differ difficult dig digital dim dinner direct dirt dirty disagree disappear disaster discount discover discuss disease dish dismiss display distance distant distinct dive divide dizzy doc doctor dog doll domain donate done door dose dot double doubt down dozen draft drag drain drama draw dream dress drift drink drive drop drum dry duck due dull dump dust duty
each ear early earn earth ease east easy eat echo edge edit effect effort egg eight either elbow elder elect elegant element elephant else email empty end enemy energy engage engine enjoy enough ensure enter entire entry equal error escape essay essential estate even event every evidence evil exact exam example exceed except excess excuse exercise exist exit expect expense expert explain explore export expose express extend extra eye
face fact fail fair faith fall false family famous fan fancy far farm fashion fast fat fate father fault fear feather feature february fee feed feel fellow fence fever few field fierce fight figure file fill film final finance find fine finger finish fire firm first fish fit fix flag flame flash flat flavor flee fleet flesh flex flight flip float flood floor flour flow fluid fly focus fog fold folk follow food fool foot for force forest forget fork form formal former forth fortune forward found fox frame free freeze fresh friend from front frost fruit fuel full fun fund funny fur future
gain game gap garden gas gate gather gave gear gem gender general gentle get ghost giant gift girl give glad glass gleam glide global glory glove glow goal goat god gold golf good got govern grab grace grade grain grand grant grape graph grasp grass grave gray great green greet grid grief grin grip grocery ground group grow growth guard guess guest guide guilt guitar gun guy
habit hair half hall hand handle hang happen happy hard harm harvest hat hate have hawk hay hazard head heal health hear heart heat heavy height held hell hello help hen her here hero hers hey hidden high hill him hint hip hire his history hit hobby hold hole holiday hollow holy home honest honey honor hope horizon horn horse host hot hotel hour house how however huge human humor hundred hunt hurry hurt husband hut
ice icon idea ideal idle ignore ill image imagine impact import improve inch include income indeed index indian indoor industry infant inform injury inner input insect inside insist inspire install instance instead instrument insult intact intake integer intend intense interest internal into invent invite iron island issue item its itself
jacket january jazz jeans jet job join joint joke journal journey joy judge juice july jump june junior jury just
keen keep key kick kid kill kind king kiss kit kitchen knee knew knife knock know known
lab label lack ladder lady lake lamp land lane language lap large laser last late laugh law lawn lay layer lazy lead leaf league lean learn least leather leave left leg legal lemon lend length lens less lesson let letter level liar liberal liberty library license lid life lift light like likely limb limit line link lion lip liquid list listen little live load loan local lock log lonely long look loose lord lose loss lost lot loud love low luck lunch lung
machine mad made magic mail main major make male mall man manage manner many map march margin mark market marriage married marry mask mass master match mate math matter may maybe mayor meal mean measure meat media medical meet melody member memory mental mention menu mercy mere merit mess metal meter method middle might mild mile milk mill mind mine minor minute mirror miss mistake mix mode model modern modest mom moment money monitor month mood moon moral more morning most mother motion motor mount mouse mouth move movie much mud muscle music must myth
nail name narrow nation native nature near neat neck need needle neighbor neither nerve nest net network neutral never new news next nice night nine noble nod noise none noon nor north nose note nothing notice notion novel now nuclear number nurse nut
oak obey object observe obtain obvious occasion ocean october odd off offer officer often oil old on once one only onto open opera opinion oppose option oral orange orbit order organ origin other our out outer outside oven over owe own owner
pace pack page pain paint pair palace pale pan panel panic paper parade parent park part party pass past path patient pattern pause pay peace peak peanut pearl pen pencil people pepper per perfect perform perhaps period permit person pet phase phone photo phrase piano pick picture piece pig pile pilot pin pink pipe pitch pity place plain plan plane planet plant plastic plate play plaza please plenty plot plus pocket poem poet point pole police policy polite pond pool poor pop popular port pose position positive possess possible post pot potato pound pour powder power praise pray precise predict prefer prepare present press pretty prevent price pride priest primary prime prince print prior prison private prize probably problem proceed process produce product profile profit program progress project promise prompt proof proper property propose protect proud prove provide public pull pulse pump punch pupil purchase pure purple purpose push put
quality quarter queen question quick quiet quit quite quiz quote
rabbit race radio rail rain raise rally ram range rank rapid rare rate rather raw reach react read ready real realm rear reason rebel recall receive recent recipe record red reduce refer reflect reform refuse regard region regret regular relate relax release relief rely remain remark remember remind remote remove rent repair repeat replace reply report represent require rescue research reserve resist resolve resort resource respect respond rest result return reveal review reward rice rich ride right ring rise risk river road roar rock role roll roof room root rope rose rough round route row royal rub rude rug rule run rural rush rust
sad safe sail salad sale salt same sample sand sang sap sat save say scale scan scar scare scene school science scope score scout scrap scream screen screw script sea seal search season seat second secret section sector secure see seed seek seem segment seize select self sell send sense sent series serve session set settle seven severe sew sex shade shadow shake shall shame shape share sharp shave she sheep sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shower shut shy sick side sigh sight sign signal silent silk silly silver similar simple since sing single sink sir sister sit site six size ski skill skin skirt sky slave sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap snow so soap soccer social sock soda soft soil solar sold solid solve some son song soon sore sorry sort soul sound soup source south space spare speak special speed spell spend sphere spill spin spirit split spoke sport spot spray spread spring square squeeze stable staff stage stair stake stand star stare start state station stay steady steak steal steam steel steep steer stem step stick still sting stir stock stomach stone stood stop store storm story stove straight strange strap straw stream street stress stretch strict strike string strip stroke strong struggle student studio study stuff stupid style subject submit subtle suburb succeed such sudden suffer sugar suggest suit sum summer sun super supply support suppose sure surface surge surprise surround survey survive suspect swallow swam swap swear sweat sweep sweet swim swing switch sword symbol symptom system
table tack tail take tale talk tall tank tap tape target task taste tax tea teach team tear tech tell ten tend tennis tent term test text than thank that the their them theme then there these they thick thin thing think third this those though thought thousand threat three throat through throw thumb thursday thus ticket tide tie tight tile till time tin tiny tip tire title toast today toe together toilet token told tomato tomorrow ton tone tongue tonight too tool tooth top topic total touch tough tour toward towel tower town toy trace track trade trail train trait travel tread treat tree trend trial tribe trick trip troop true trunk trust truth try tube tune turn twelve twenty twice twin two type
ugly ultimate unable uncle under unfair union unit united universe unknown unless until upon upper upset urban urge use used useful user usual
vacant vacuum valid valley value van various vary vast vegetable vehicle vendor venture verb verse version very vessel veteran via victim victory view village vine violent virtual virus visible vision visit visual vital vivid voice volume vote
wage wait wake walk wall want war warm warn wash waste watch water wave way weak wealth weapon wear weather web wedding week weird welcome well west wet whale what wheat wheel when where which while white who whole whose why wide wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish with within without witness wolf woman wonder wood wool word work world worry worth would wound wrap wrist write wrong
yard year yell yellow yes yet yield you young your youth
zero zone zoo zoom
`;

/** The word list as an array, de-duplicated, upper-cased for play. */
export const WORDS = [...new Set(WORDS_TEXT.trim().split(/\s+/))].map((w) => w.toUpperCase());

/** A trie node: children by letter, plus whether a word ends here. */
function trieNode() {
  return { word: false, next: new Map() };
}

const ROOT = trieNode();
for (const word of WORDS) {
  let node = ROOT;
  for (const letter of word) {
    if (!node.next.has(letter)) node.next.set(letter, trieNode());
    node = node.next.get(letter);
  }
  node.word = true;
}

/** True when `word` (any case) is in the list and long enough to play. */
export function isWord(word) {
  const upper = word.toUpperCase();
  if (upper.length < 3) return false;
  let node = ROOT;
  for (const letter of upper) {
    node = node.next.get(letter);
    if (!node) return false;
  }
  return node.word;
}

/** The trie root, for the board solver's prefix-pruned search. */
export function trieRoot() {
  return ROOT;
}
