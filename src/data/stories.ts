export const categories = ["FOOD", "SEX", "ALCOHOL"] as const;

export type StoryCategory = (typeof categories)[number];
export type PublicationStatus = "published";

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
};

export type Story = {
  identifier: string;
  headline: string;
  slug: string;
  primaryCategory: StoryCategory;
  description: string;
  author: string;
  publicationDate: string;
  heroImage: string;
  heroImageDescription: string;
  moment: string;
  tone: string;
  emotion: string;
  outcome: string;
  articleIntroduction: string;
  articleSections: ArticleSection[];
  articleQuote: string;
  planningNotes: string[];
  editorialConclusion: string;
  relatedStorySlugs: string[];
  featured: boolean;
  publicationStatus: PublicationStatus;
};

export const categoryDetails: Record<StoryCategory, { number: string; emotion: string; outcome: string; description: string }> = {
  FOOD: { number: "01", emotion: "Belonging", outcome: "Leave more connected than you arrived", description: "Nourishment, hospitality and the tables that hold us." },
  SEX: { number: "02", emotion: "Intimacy", outcome: "Feel seen, wanted and closer", description: "Intimacy, confidence and the courage to be known." },
  ALCOHOL: { number: "03", emotion: "Celebration", outcome: "Turn a passing moment into an occasion", description: "Celebration, ritual and a better reason to raise a glass." },
};

const articleIntroduction = "There are experiences that fill time, and experiences that change its texture. This is about the second kind: the rare choice that makes an ordinary hour feel deliberate, generous and fully lived.";
const articleSections: ArticleSection[] = [
  { heading: "Why this matters", paragraphs: ["Because the life moment comes first. The setting, object or reservation only matters if it helps you become more present inside it. We look past status and novelty to the feeling that remains after the receipt is gone."] },
  { heading: "The experience", paragraphs: ["Choose the person before the place. Leave margin around the plan. Arrive without rushing, ask one better question, and notice what the room makes possible. The goal is not a perfect night. It is a night you were actually there for."] },
];
const articleQuote = "The best luxury is not excess. It is attention, beautifully placed.";
const planningNotes = ["Protect more time than you think you need.", "Let one considered detail carry the evening.", "Keep the phone out of reach, not face down."];

type StorySeed = Omit<Story, "author" | "publicationDate" | "heroImageDescription" | "emotion" | "outcome" | "articleIntroduction" | "articleSections" | "articleQuote" | "planningNotes" | "publicationStatus">;

const seeds: StorySeed[] = [
  { identifier: "01", primaryCategory: "FOOD", headline: "The Dinner That Makes Time Disappear", slug: "the-dinner-that-makes-time-disappear", description: "Six restaurants for the night when the table matters more than the reservation.", moment: "For two people with something worth saying", heroImage: "/images/food.png", tone: "gold", editorialConclusion: "YES, when the company is the occasion.", relatedStorySlugs: ["coffee-worth-waking-up-early-for", "cook-one-impossibly-good-thing", "the-long-lunch-is-not-dead"], featured: true },
  { identifier: "02", primaryCategory: "FOOD", headline: "Coffee Worth Waking Up Early For", slug: "coffee-worth-waking-up-early-for", description: "The rare rooms where the first hour of the day feels entirely your own.", moment: "For reclaiming a quiet morning", heroImage: "/images/hero.png", tone: "cream", editorialConclusion: "YES, if you arrive before the city does.", relatedStorySlugs: ["the-dinner-that-makes-time-disappear", "cook-one-impossibly-good-thing", "a-table-set-for-coming-home"], featured: true },
  { identifier: "03", primaryCategory: "FOOD", headline: "Cook One Impossibly Good Thing", slug: "cook-one-impossibly-good-thing", description: "A roast chicken, a sharp knife and the confidence to stop overcomplicating dinner.", moment: "For becoming the host you remember", heroImage: "/images/food.png", tone: "rust", editorialConclusion: "YES. Mastery is more memorable than variety.", relatedStorySlugs: ["the-dinner-that-makes-time-disappear", "coffee-worth-waking-up-early-for", "a-table-set-for-coming-home"], featured: false },
  { identifier: "04", primaryCategory: "FOOD", headline: "The Long Lunch Is Not Dead", slug: "the-long-lunch-is-not-dead", description: "Where to let noon become four and conversation outrun the check.", moment: "For friendships that deserve more than an hour", heroImage: "/images/food.png", tone: "olive", editorialConclusion: "YES, and put the phone away.", relatedStorySlugs: ["the-dinner-that-makes-time-disappear", "coffee-worth-waking-up-early-for", "a-table-set-for-coming-home"], featured: true },
  { identifier: "05", primaryCategory: "FOOD", headline: "A Table Set for Coming Home", slug: "a-table-set-for-coming-home", description: "The objects, rituals and generous imperfections that make people want to stay.", moment: "For gathering your people again", heroImage: "/images/hero.png", tone: "ink", editorialConclusion: "YES. The feeling is the luxury.", relatedStorySlugs: ["the-dinner-that-makes-time-disappear", "cook-one-impossibly-good-thing", "the-long-lunch-is-not-dead"], featured: false },
  { identifier: "06", primaryCategory: "SEX", headline: "Luxury Sheets Worth Every Dollar", slug: "luxury-sheets-worth-every-dollar", description: "Not thread-count theater. Bedding that changes the way a room, and a night, feels.", moment: "For making the ordinary intimate", heroImage: "/images/romance.png", tone: "rose", editorialConclusion: "YES, if you buy for feel, not status.", relatedStorySlugs: ["the-hotel-room-built-for-reconnection", "desire-begins-before-the-bedroom", "the-bedroom-should-feel-like-an-invitation"], featured: true },
  { identifier: "07", primaryCategory: "SEX", headline: "The Hotel Room Built for Reconnection", slug: "the-hotel-room-built-for-reconnection", description: "Privacy, light, sound and the small design decisions that help two people return to each other.", moment: "For the weekend you stop postponing", heroImage: "/images/romance.png", tone: "wine", editorialConclusion: "ONLY FOR THE RIGHT PERSON. A room cannot do the honest part for you.", relatedStorySlugs: ["luxury-sheets-worth-every-dollar", "desire-begins-before-the-bedroom", "how-to-ask-for-what-you-want"], featured: true },
  { identifier: "08", primaryCategory: "SEX", headline: "Desire Begins Before the Bedroom", slug: "desire-begins-before-the-bedroom", description: "The lost art of anticipation, and why attention is still the most seductive gesture.", moment: "For restoring electricity to familiarity", heroImage: "/images/hero.png", tone: "plum", editorialConclusion: "YES. Attention compounds.", relatedStorySlugs: ["luxury-sheets-worth-every-dollar", "the-hotel-room-built-for-reconnection", "how-to-ask-for-what-you-want"], featured: false },
  { identifier: "09", primaryCategory: "SEX", headline: "How to Ask for What You Want", slug: "how-to-ask-for-what-you-want", description: "A mature guide to replacing performance, guessing and silence with a better conversation.", moment: "For choosing courage over assumption", heroImage: "/images/romance.png", tone: "sand", editorialConclusion: "YES, when curiosity replaces demand.", relatedStorySlugs: ["the-hotel-room-built-for-reconnection", "desire-begins-before-the-bedroom", "the-bedroom-should-feel-like-an-invitation"], featured: false },
  { identifier: "10", primaryCategory: "SEX", headline: "The Bedroom Should Feel Like an Invitation", slug: "the-bedroom-should-feel-like-an-invitation", description: "Lighting, texture, temperature and the quiet removal of everything that kills the mood.", moment: "For making space for closeness", heroImage: "/images/romance.png", tone: "clay", editorialConclusion: "YES. Design the feeling, not the photograph.", relatedStorySlugs: ["luxury-sheets-worth-every-dollar", "desire-begins-before-the-bedroom", "how-to-ask-for-what-you-want"], featured: false },
  { identifier: "11", primaryCategory: "ALCOHOL", headline: "Champagne Worth Saving for Life's Biggest Moments", slug: "champagne-worth-saving-for-lifes-biggest-moments", description: "Five bottles with enough character to become part of the story you tell later.", moment: "For marking the day properly", heroImage: "/images/hero.png", tone: "champagne", editorialConclusion: "YES. The memory deserves a ritual.", relatedStorySlugs: ["the-one-bottle-home-bar", "a-beer-garden-at-golden-hour", "the-cocktail-that-starts-a-celebration"], featured: true },
  { identifier: "12", primaryCategory: "ALCOHOL", headline: "The One-Bottle Home Bar", slug: "the-one-bottle-home-bar", description: "A beautiful bottle, cold ice and one drink you can make without looking anything up.", moment: "For welcoming someone well", heroImage: "/images/hero.png", tone: "amber", editorialConclusion: "YES. Hospitality beats inventory.", relatedStorySlugs: ["champagne-worth-saving-for-lifes-biggest-moments", "a-beer-garden-at-golden-hour", "the-cocktail-that-starts-a-celebration"], featured: false },
  { identifier: "13", primaryCategory: "ALCOHOL", headline: "A Beer Garden at Golden Hour", slug: "a-beer-garden-at-golden-hour", description: "The places that understand cold beer tastes better with open sky and nowhere else to be.", moment: "For ending the week among friends", heroImage: "/images/food.png", tone: "moss", editorialConclusion: "YES, before the sun disappears.", relatedStorySlugs: ["champagne-worth-saving-for-lifes-biggest-moments", "the-one-bottle-home-bar", "the-cocktail-that-starts-a-celebration"], featured: false },
  { identifier: "14", primaryCategory: "ALCOHOL", headline: "Whiskey for the Night You Need to Think", slug: "whiskey-for-the-night-you-need-to-think", description: "Not escape. A measured pour, a quiet chair and enough room to hear yourself clearly.", moment: "For sitting with the truth", heroImage: "/images/hero.png", tone: "oak", editorialConclusion: "ONLY FOR THE RIGHT PERSON. Reflection must remain the point.", relatedStorySlugs: ["the-one-bottle-home-bar", "a-beer-garden-at-golden-hour", "the-cocktail-that-starts-a-celebration"], featured: false },
  { identifier: "15", primaryCategory: "ALCOHOL", headline: "The Cocktail That Starts a Celebration", slug: "the-cocktail-that-starts-a-celebration", description: "How to make the first ten minutes feel like everyone came to the right place.", moment: "For turning arrival into occasion", heroImage: "/images/food.png", tone: "red", editorialConclusion: "YES. The welcome becomes the memory.", relatedStorySlugs: ["champagne-worth-saving-for-lifes-biggest-moments", "the-one-bottle-home-bar", "a-beer-garden-at-golden-hour"], featured: false },
];

type EditorialCopy = Pick<Story, "articleIntroduction" | "articleSections" | "articleQuote" | "planningNotes">;

const editorialCopy: Record<string, EditorialCopy> = {
  "the-dinner-that-makes-time-disappear": {
    articleIntroduction: "A memorable dinner does not announce itself with a tasting menu or a velvet rope. It begins when the room gives two people enough quiet to become interesting to each other again.",
    articleSections: [
      { heading: "Choose the hour first", paragraphs: ["Before choosing a restaurant, choose the kind of evening you want. A first date needs a little movement and an easy exit. An anniversary deserves a room that lets a story unfold without being hurried toward dessert.", "The best tables are not always the most central. A corner, a banquette, or a seat facing the room can create the right amount of privacy without turning dinner into isolation."] },
      { heading: "Let hospitality do its work", paragraphs: ["We notice service most when it understands timing. Water appears before the glass is empty. A question is answered without a lecture. The meal has shape, but the people at it remain in charge.", "Order one thing you already know you love and one thing that gives the evening a little risk. The point is not to perform taste. It is to give the table something to talk about."] },
    ],
    articleQuote: "The best table is the one that makes leaving feel premature.",
    planningNotes: ["Book for the pace of the evening, not the prestige of the room.", "Leave room between courses for the conversation to change direction.", "Put the phone away before the first plate arrives."],
  },
  "coffee-worth-waking-up-early-for": {
    articleIntroduction: "The rare morning coffee is not really about caffeine. It is about borrowing the first hour back from the machinery of the day.",
    articleSections: [
      { heading: "Arrive before the noise", paragraphs: ["A good morning room has a slower rhythm than the street outside. Chairs are being set, light is finding the windows, and the first regulars are not yet asking the day to prove itself.", "Choose a place where you can stay for a little while without apologizing for it. A coffee worth waking for creates a margin between sleep and obligation."] },
      { heading: "Make one small ritual deliberate", paragraphs: ["Bring a notebook, a newspaper, or nothing at all. The luxury is not multitasking in a more beautiful setting; it is allowing one simple act to be enough.", "If the coffee is excellent, notice why. If it is merely good, notice what the room gives you instead. The morning can still be worth the trip when the drink is not the whole story."] },
    ],
    articleQuote: "A morning becomes yours the moment you stop asking it to hurry.",
    planningNotes: ["Go early enough to hear the room before it fills.", "Order the thing the staff makes with confidence.", "Protect ten unproductive minutes after the last sip."],
  },
  "cook-one-impossibly-good-thing": {
    articleIntroduction: "The most generous home cooks are not the ones with the largest repertoire. They are the ones who know one thing well enough to make it feel like an invitation.",
    articleSections: [
      { heading: "Choose a dish with a point of view", paragraphs: ["A roast chicken, a bowl of pasta, a cake with a dark edge—choose something that rewards attention but does not demand theater. The dish should leave you available to the people you invited.", "Read the recipe once, then prepare the room. Clear the counter, set out the salt, and make the first drink before the pan gets hot. Confidence is often just the absence of avoidable scrambling."] },
      { heading: "Serve the feeling, not the performance", paragraphs: ["Good food can arrive on a mismatched plate. It can be cut at the table, passed by hand, and interrupted by laughter. Perfection is a poor host when it makes everyone afraid to help.", "Make one element extraordinary and let the rest be simple. A crisp skin, a bright sauce, or a warm dessert is enough to give the evening a center of gravity."] },
    ],
    articleQuote: "Mastery is the freedom to stop fussing when the people arrive.",
    planningNotes: ["Cook one signature element; buy or simplify the rest.", "Write the timing on paper before you start.", "Sit down while the food is still warm."],
  },
  "the-long-lunch-is-not-dead": {
    articleIntroduction: "A long lunch is an act of resistance against the idea that every meal must justify itself by being efficient. Noon can become four o'clock if the conversation earns it.",
    articleSections: [
      { heading: "Give the afternoon somewhere to go", paragraphs: ["Choose a table that does not feel like a staging area for the next reservation. Natural light helps, but room to linger matters more. The best long lunches have a little softness around the edges.", "Tell the people you are meeting that you have time. It changes the first five minutes, which changes the questions, which changes the meal."] },
      { heading: "Let the middle be unplanned", paragraphs: ["Order in waves. Share something, pause, order again. A lunch becomes memorable when nobody is forced to fill every silence or defend every choice.", "The measure of the afternoon is not how many courses arrived. It is whether you left with a story you did not have when you sat down."] },
    ],
    articleQuote: "Time is an ingredient, and lunch is better when you do not ration it.",
    planningNotes: ["Book the table late enough to avoid watching the clock.", "Tell the restaurant you intend to linger.", "Keep the last hour free of errands."],
  },
  "a-table-set-for-coming-home": {
    articleIntroduction: "A table can be furniture, or it can be a message: you are expected, there is enough, and you do not have to perform your arrival.",
    articleSections: [
      { heading: "Set the welcome before the door opens", paragraphs: ["A low light, a glass already waiting, bread within reach—small signals tell people they can settle. The table does not need to match. It needs to feel considered.", "Leave one imperfect thing visible. Hospitality is more persuasive when it feels lived in rather than staged for evidence."] },
      { heading: "Make room for the people you have", paragraphs: ["The most useful objects are the ones that help a meal keep moving: a bowl that can be passed, a chair that does not punish a long conversation, a serving spoon that invites another portion.", "Set the table for the evening you hope to have, then let the evening become itself. Generosity is not a tablescape; it is attention that survives the first spill."] },
    ],
    articleQuote: "The feeling is the luxury: someone thought about your arrival before you made it.",
    planningNotes: ["Set the first drink and the first bite before guests arrive.", "Use one beautiful object and keep the rest easy.", "Do not apologize for the room you live in."],
  },
  "luxury-sheets-worth-every-dollar": {
    articleIntroduction: "The best sheets do not make a bedroom look expensive. They make it easier to stay, to sleep, to talk, and to notice the person beside you.",
    articleSections: [
      { heading: "Buy for the hand, not the number", paragraphs: ["Thread count is an unreliable shortcut for feel. What matters in the room is the relationship between fiber, weave, weight, temperature, and the way the fabric changes after washing.", "Touch the material if you can. A sheet should invite the body rather than announce its specifications. The right choice is the one you stop thinking about once you are in bed."] },
      { heading: "Design for return", paragraphs: ["A bedroom built for closeness is not a set. It is a room with fewer interruptions: softer light, a place for water, a phone that can live elsewhere, and enough space for two people to arrive at the same pace.", "Luxury is not adding more objects. It is removing the friction that keeps you from being present."] },
    ],
    articleQuote: "Comfort is not indulgence when it makes room for another person.",
    planningNotes: ["Feel the fabric before trusting the label.", "Wash once before judging a sheet.", "Remove one device from the bedroom tonight."],
  },
  "the-hotel-room-built-for-reconnection": {
    articleIntroduction: "A hotel room cannot repair a relationship. It can, however, remove enough domestic noise for two people to remember that they are still curious about each other.",
    articleSections: [
      { heading: "Choose privacy over spectacle", paragraphs: ["The most useful room is not necessarily the one with the largest view. It is the one where the door closes, the bed is comfortable, the light can be softened, and the morning does not begin with a logistical problem.", "Look for a layout that lets each person have a little space without becoming separate. Reconnection needs both closeness and permission to breathe."] },
      { heading: "Arrive without an itinerary", paragraphs: ["Bring one question you have not asked lately. Leave one stretch of the day unplanned. The point of leaving home is not to recreate home in a prettier location; it is to make a new rhythm possible.", "A room becomes part of the memory when it supports the conversation, not when it competes with it."] },
    ],
    articleQuote: "A room can create the conditions for honesty; it cannot do the honest part for you.",
    planningNotes: ["Choose a room for quiet and layout before view.", "Plan one shared ritual and leave the rest open.", "Ask what would make returning home feel different."],
  },
  "desire-begins-before-the-bedroom": {
    articleIntroduction: "Desire rarely begins at the moment someone touches you. It begins when attention arrives early enough to make the ordinary feel charged.",
    articleSections: [
      { heading: "Anticipation is a form of care", paragraphs: ["A thoughtful message, a remembered preference, or an evening protected from interruption can say more than a grand gesture. Desire grows when a person feels noticed without feeling managed.", "The goal is not to manufacture suspense. It is to make room for curiosity before either person is expected to perform."] },
      { heading: "Replace guessing with invitation", paragraphs: ["Ask what would feel good tonight, and listen to the answer as information rather than a verdict. A relationship becomes more electric when both people can be specific without becoming afraid of disappointing each other.", "The most seductive thing in a familiar relationship may be the willingness to remain interested."] },
    ],
    articleQuote: "Attention compounds. It is the quietest way to make familiarity feel new.",
    planningNotes: ["Send one message that names a real appreciation.", "Ask a question without trying to steer the answer.", "Let a yes be enthusiastic and a no be easy."],
  },
  "how-to-ask-for-what-you-want": {
    articleIntroduction: "Most people do not need a more impressive performance. They need a sentence they can say before resentment, guessing, or silence takes over the room.",
    articleSections: [
      { heading: "Make the request smaller", paragraphs: ["“I want more intimacy” is honest but difficult to act on. “Could we spend ten minutes without our phones and tell each other what we are looking forward to?” gives the other person a door they can actually walk through.", "A request is not a demand wearing softer clothing. It includes room for the other person to answer truthfully."] },
      { heading: "Let curiosity protect the conversation", paragraphs: ["Ask what they heard. Ask what would make the request easier. If the answer is no, believe it without turning the moment into a trial.", "The quality of a relationship is often visible in what happens after the first vulnerable sentence—not whether the sentence produced an immediate yes."] },
    ],
    articleQuote: "Clarity is kinder than the performance of being easy to please.",
    planningNotes: ["Ask for one concrete thing, not a personality change.", "Choose a neutral moment rather than the middle of conflict.", "Thank the other person for answering honestly."],
  },
  "the-bedroom-should-feel-like-an-invitation": {
    articleIntroduction: "A bedroom does not need to look seductive. It needs to make closeness feel possible, unhurried, and free from the small frictions that quietly drain desire.",
    articleSections: [
      { heading: "Remove what interrupts", paragraphs: ["Harsh light, laundry that has become architecture, a phone within reach, and a temperature nobody can agree on all ask the body to stay alert. Start by taking away one interruption.", "Texture matters because the body believes what the room repeats. A blanket, a lamp, or a chair can make the difference between passing through and settling in."] },
      { heading: "Design for two different people", paragraphs: ["An inviting room does not assume identical preferences. Add layers of light, separate places for belongings, and enough freedom for one person to read while the other rests.", "The room is successful when it supports consent, comfort, and curiosity—not when it photographs well."] },
    ],
    articleQuote: "Design the feeling, not the photograph.",
    planningNotes: ["Dim one light and move the phone out of reach.", "Add one tactile layer you both enjoy.", "Ask what would make the room easier to enter tonight."],
  },
  "champagne-worth-saving-for-lifes-biggest-moments": {
    articleIntroduction: "The bottle worth saving is not the one with the loudest label. It is the one you can remember opening: who was there, what changed, and why the cork felt like a small ceremony.",
    articleSections: [
      { heading: "Choose the moment before the bottle", paragraphs: ["A celebration does not become meaningful because a drink is expensive. Decide what you are marking first, then choose something with enough character to meet the occasion without swallowing it.", "Ask the shop or producer for a bottle with a story you can tell accurately. A little context makes the first pour feel like participation rather than consumption."] },
      { heading: "Serve attention with it", paragraphs: ["Chill what needs chilling, use glasses that let the drink open, and give people something to eat. The most generous host makes room for the person who is not drinking, too.", "A great bottle should sharpen the memory, not become the memory. Keep the celebration larger than the label."] },
    ],
    articleQuote: "The memory deserves a ritual, but the ritual should never replace the people in it.",
    planningNotes: ["Write down the occasion before choosing the bottle.", "Offer a thoughtful zero-proof option.", "Keep the first pour small enough to stay present."],
  },
  "the-one-bottle-home-bar": {
    articleIntroduction: "A home bar does not need a shelf of ambition. One bottle, good ice, a useful glass, and the confidence to welcome someone without apology can be enough.",
    articleSections: [
      { heading: "Choose versatility over theater", paragraphs: ["The right bottle gives you more than one good drink. It can be served simply, lengthened with something cold, or used as the backbone of a drink you make often enough to remember.", "Buy for the people who actually visit. A beautiful bottle that sits untouched is décor; a modest one that starts a conversation is hospitality."] },
      { heading: "Build the ritual around the guest", paragraphs: ["Cold water, a snack, and an easy alternative matter as much as the pour. Ask what someone likes before announcing what you planned for them.", "The home bar becomes generous when it lowers the pressure to perform taste. Make one drink well, then sit down."] },
    ],
    articleQuote: "Hospitality beats inventory every time.",
    planningNotes: ["Pick one bottle you can serve three ways.", "Keep good ice and water within reach.", "Ask before pouring; welcome is not a guessing game."],
  },
  "a-beer-garden-at-golden-hour": {
    articleIntroduction: "There is a particular pleasure in a cold beer outside when nobody has asked the evening to become more impressive than it is. Open sky does half the work.",
    articleSections: [
      { heading: "Let the setting be enough", paragraphs: ["The best outdoor drinking places understand proportion: shade when the sun turns, food that can be shared, and enough room for a conversation to move beyond the first round.", "Choose the seat that lets you see the light change. A good view is not a backdrop; it is a reminder that the night is moving whether you document it or not."] },
      { heading: "End the week gently", paragraphs: ["A beer garden can be a celebration without becoming a contest. Alternate with water, eat something substantial, and let the last drink be a choice rather than an expectation.", "The occasion is the permission to stop optimizing. Stay until the air changes, then leave while the evening still belongs to you."] },
    ],
    articleQuote: "The best last round is the one you can remember clearly.",
    planningNotes: ["Arrive before the golden hour rather than chasing it.", "Order food before the second drink.", "Make leaving part of the plan."],
  },
  "whiskey-for-the-night-you-need-to-think": {
    articleIntroduction: "A measured pour can create a pause, but it cannot solve the thing you are avoiding. The useful ritual is the one that gives thought a chair without asking alcohol to carry it.",
    articleSections: [
      { heading: "Make the glass a boundary", paragraphs: ["Choose a quiet place, a small pour, and a glass of water. The ritual works when it has edges: one drink, one question, one stretch of time without the demand for an answer.", "Taste slowly enough to notice the difference between warmth and escape. If the night needs something else, let the ritual end without a second pour."] },
      { heading: "Give reflection a next step", paragraphs: ["Write down what you know, what you do not know, and what you can do tomorrow. A drink may soften the noise, but the useful part is the decision you make while clear.", "For some nights, the better choice is tea, a walk, or no drink at all. The point is to hear yourself, not to disappear."] },
    ],
    articleQuote: "Reflection must remain the point.",
    planningNotes: ["Set the pour before you sit down.", "Keep water and food beside it.", "Write one next action before the glass is empty."],
  },
  "the-cocktail-that-starts-a-celebration": {
    articleIntroduction: "The first drink does not need to be complicated. It needs to tell everyone arriving that the evening has begun and that there is room for them in it.",
    articleSections: [
      { heading: "Make the welcome legible", paragraphs: ["A chilled glass, a bright garnish, and a drink that can be made without disappearing into the kitchen are enough. Prepare the parts before the doorbell so the host remains part of the room.", "The best opening cocktail creates a shared first language. It gives strangers something to hold while they become less strange to one another."] },
      { heading: "Keep the night larger than the recipe", paragraphs: ["Offer a zero-proof version with the same care. Make food visible. Let people choose their pace without an announcement.", "A celebration starts when people feel expected, not when the shaker makes noise. The drink is the first sentence, not the whole conversation."] },
    ],
    articleQuote: "The welcome becomes the memory.",
    planningNotes: ["Batch what can be batched before guests arrive.", "Give the non-drinker equal visual and sensory care.", "Put food out before the first refill."],
  },
};

// Append point for articles published through the FSA Gauntlet pipeline
// (process-article.vercel.app). Kept as its own array, separate from the
// hand-authored `seeds`/`editorialCopy` above, so automated publishing never
// touches that existing content -- it only ever appends here.
export const gauntletStories: Story[] = [
];

// Typed as Story[] here (same as the original direct assignment) so each
// mapped object is checked against Story at this point, keeping literal
// types like publicationStatus: "published" intact. Spreading this into
// `stories` below, rather than inlining the .map() there, avoids widening
// those literals back to plain `string`.
const seedStories: Story[] = seeds.map((story) => ({
  ...story,
  author: "Ross Rogers",
  publicationDate: "2026-07-17",
  heroImageDescription: story.primaryCategory === "SEX" ? "Warm light across an intimate hotel room" : story.primaryCategory === "FOOD" ? "A warmly lit table prepared for a memorable gathering" : "A warmly lit setting for a considered drink and celebration",
  emotion: categoryDetails[story.primaryCategory].emotion,
  outcome: categoryDetails[story.primaryCategory].outcome,
  ...(editorialCopy[story.slug] || { articleIntroduction, articleSections, articleQuote, planningNotes }),
  publicationStatus: "published",
}));

export const stories: Story[] = [...seedStories, ...gauntletStories];

export const storyPath = (story: Story) => `/${story.primaryCategory.toLowerCase()}/${story.slug}`;
export const storiesForCategory = (category: StoryCategory) => stories.filter((story) => story.primaryCategory === category && story.publicationStatus === "published");
export const relatedStoriesFor = (story: Story) => story.relatedStorySlugs
  .map((slug) => stories.find((candidate) => candidate.slug === slug))
  .filter((candidate): candidate is Story => candidate !== undefined)
  .filter((candidate) => candidate.slug !== story.slug)
  .slice(0, 3);
