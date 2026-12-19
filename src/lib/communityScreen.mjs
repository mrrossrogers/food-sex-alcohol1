// Conservative English vocabulary. Unknown words stay private, including names.
// No remote calls, general-purpose free-form model, or per-request charges.
const words=s=>new Set(s.trim().split(/\s+/));
const food=words('food breakfast lunch brunch dinner supper meal feast pizza pizzas pepperoni cheese crust pineapple mushroom mushrooms slice pasta spaghetti garlic bread toast butter steak steaks fries chips burger burgers chicken tacos taco rice beans bacon eggs pancakes waffles syrup lobster seafood fish shrimp salmon sushi ramen curry noodles soup salad tomato tomatoes basil pasta sauce lasagna grilled sandwich sandwiches roast beef potatoes potato roast mashed chicken biscuits gravy dumplings noodles chocolate cake pie apple ice cream cookies pancakes sandwich cinnamon buns rolls cheddar sourdough olives pickles mac macaroni fried fresh homemade hot cold spicy crispy salty sweet barbecue bbq ribs chocolate dessert dough roast lamb pancakes cheese toast popcorn strawberries fruit peaches cherry peanut honey jam pancakes chili cornbread roast bagel butter croissant french onion meatballs pancakes pancakes oysters parmesan sausage bacon ham prawns baked beans nachos wings melted rare medium well done thin deep dish sour lemon lime orange vanilla brownie brownies');
const company=words('wife husband love partner spouse friend friends boyfriend girlfriend dog cat family sister brother mom mum dad mother father grandmother grandfather grandpa grandma parents siblings best favorite favourite kids children daughter son sweetheart nobody alone solitude myself everyone people dogs cats both together us company evening night table silence memories music radio dance dancing laugh laughing jokes stories talk talking quiet sitting standing holding hands hugs laughing kiss kisses watch watching movie movies singing songs walk walking sunset sunrise stars sky heart home missed miss laughing laugh funny smile smiles happy person ones humans much laughter tears husband eyes remembers remember always sharing share loved grew growing sober married conversation kitchen chairs old married married again');
const drink=words('drink drinks water tea coffee beer wine champagne whiskey whisky bourbon rye soda lime lemonade juice milk glass toast cheers raising raise cocktail cocktails martini margarita mocktail spritz seltzer cider gin vodka tonic rum cola coke sparkling red white rose pint cup bottle bubbles scotch lager tequila espresso ice cold beer sober sobriety drinking alcohol none dry hot cocoa chocolate neat stout root mugs mug');
const detail=words('home table porch patio beach ocean sea lake river park garden yard kitchen diner restaurant booth bar couch sofa bed roof balcony outside inside deck fire fireplace campfire mountain mountains backyard front back door floor sand diner counter window sunset sunrise stars boat street first last final morning night evening today tomorrow tonight yesterday summer winter lunch time childhood years ago year late early long little every always old again never once forever favorite favourite perfect special good best great better amazing excellent beautiful simple warm happy enough right real thing thing together standing worth behind beside next across after before because why reminded reminds remember makes make made used knew know knows want wanted love loves loved miss missed saving saved good dishes plates clock radio dishwasher music song world ends end humanity doom days day hours minutes minute left live life alive weather rain snow sun view memory memories story laugh laughs cooked cook cooks cooking order ordering eat eating toast share sharing bring bringing refill leave leaving care takes took taken standing sit sitting looking looks sounds feels feel taste tastes tasted like likes liked bring morning weekend sunday saturday friday late anniversary wedding place small big family kitchen chair room spot favourite tree blanket hospital road trip down stairs picnic fire dog sea sky light lights last second just only place nobody');
const common=words("a an the some any my our your their his her its me i we us he she it they them him who what when where how that this those these all in on by at into up out of over under off around through down from and or but if so than then still here there to for with without can could would should will might am is was are were have has had be been being do did does not dont don't i'm i've i'll i'd we'd we'll we've he's she's they're we're you're it's that's there's can't i'd he'd she'd won't isn't couldn't wouldn't would really very too more most much no yes please thank thanks now as even ever one two three four five six ten half whole extra lots too only you thanks wonderful awesome nice Yum enjoy absolutely perfect wow too please thank yes pass share brilliant best count delicious yum seconded cheers beautiful choice nothing everything another full until also damn hell bloody fuck fucking shit seriously absolutely exactly agreed agree nice choice choices idea sign count sounds delicious brilliant lovely beautiful plan respect needed perfect well done same too welcome yes yum wow definitely right better best spot sure more less simple hard pass join save room want need may get gets got give keep go take takes come comes put call bring find turn open close talk tell say said says ask run waiting wait every everyone else anything something about just wrong enough whether made needs served serves order left last always usual usually sitting off keeps getting table way back forget together while yet meal old forever least seems kind also gone better night every final");
const vocab=new Set([...food,...company,...drink,...detail,...common]);
function tokens(s){return s.toLowerCase().replaceAll('’',"'").match(/[a-z]+(?:'[a-z]+)?|[0-9]+/g)||[]}
const positiveAlias=/^(?:guest [a-z]{8}|(?:quiet|happy|lucky|hungry|last|late|midnight|sunny|sleepy|golden|blue|red|cosmic|final|brave|sweet|lazy|little|wild|salty|curious|flying|anonymous) ?(?:guest|human|panda|fox|otter|diner|chef|cat|dog|bear|owl|toast|friend|penguin|taco|potato|pizza|rabbit|badger|reader|traveler|raven|star|moon|comet|tiger|bird|duck))$/i;
export function safety({alias,fields}){
 if(!positiveAlias.test(alias))return 'alias';
 for(const s of fields){
   const normalized=s.normalize('NFKC').toLowerCase();
   if(!/^[a-z0-9 .,!?;:'’“”"()—–-]+$/.test(normalized)||/[a-z]\.[a-z]|\d.*\d.*\d|[.!?]{5}|\b(fuck|shit)\s+(?:you|your|them|him|her|me|off)\b|\b(?:fuck|fucking)\b(?! (?:good|great|delicious|amazing|perfect|love|yes|brilliant)\b)/.test(normalized))return 'ambiguous';
   const list=tokens(s);
   if(!list.length||list.some((w,i)=>!vocab.has(w)&&!(/^\d{1,2}$/.test(w)&&['years','days','hours','minutes'].includes(list[i+1]))))return 'ambiguous';
   if(/\b(you|your|he|she|they) (are |is )?(shit|a dog|a pig|a joke)\b|\b(kids|children|daughter|son)\b.*\b(bed|kiss|kisses|fuck|fucking)\b|\b(beer|wine|drink|whiskey|alcohol) for (kids|children)\b/.test(normalized))return 'ambiguous';
   if(list.length>3&&new Set(list).size/list.length<.45)return 'ambiguous';
 }
 return 'pass';
}
export function evaluate(input){
 const status=safety(input);
 if(status!=='pass')return {safety:'ambiguous'};
 if(input.kind!=='declaration')return {safety:'pass'};
 const traits=input.fields.map((v,i)=>{
   const w=tokens(v),unique=new Set(w);
   const hit=set=>w.some(t=>set.has(t));
   const topic=hit([food,company,drink][i]);
   const personal=/\b(my|i|we|our|she|he|they|alone|sober|miss|love|us|together|family|remember|nobody|favorite|favourite)\b/i.test(v);
   const specific=hit(detail)||/\d|\b(with|why|because|behind|beside|for|sober)\b/i.test(v);
   const story=topic&&unique.size>1&&(specific||personal||w.filter(t=>[food,company,drink][i].has(t)).length>1);
   return {story,topic,personal,specific,unique:unique.size};
 });
 const weakness=traits.findIndex(t=>!t.story);
 const count=k=>traits.filter(t=>t[k]).length;
 const quality=[count('story')*32,Math.min(100,new Set(input.fields.flatMap(tokens)).size*5),Math.min(100,30+count('personal')*32),Math.min(100,15+count('specific')*22+count('personal')*12),count('topic')*33];
 if(weakness!==-1)for(let j=0;j<5;j++)quality[j]=Math.min(65,quality[j]);
 return {safety:'pass',quality,weakest:weakness};
}

