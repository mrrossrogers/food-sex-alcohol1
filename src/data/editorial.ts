export const editorialViews = [
  "overview",
  "submissions",
  "issues",
  "pipeline",
  "standards",
  "review",
  "publish",
  "distribution",
  "analytics",
] as const;

export type EditorialView = (typeof editorialViews)[number];
export type EditorialSection = "Food" | "Sex" | "Alcohol";
export type IssueRelationship = "issue-bound" | "inter-issue" | "parked";
export type StoryState =
  | "idea"
  | "pitch"
  | "assigned"
  | "research"
  | "rights-check"
  | "reporting"
  | "draft"
  | "standards-review"
  | "owner-review"
  | "approved"
  | "scheduled"
  | "published"
  | "measured"
  | "parked"
  | "needs-revision"
  | "rights-blocked"
  | "sensitivity-review"
  | "correction-needed"
  | "withdrawn";

export type SubmissionStatus = "received" | "triage" | "needs-info" | "accepted" | "rejected" | "converted" | "archived";

export type RightsStatus = "clear" | "in-review" | "blocked" | "not-required";
export type IssueStatus = "concept" | "commissioning" | "in-production" | "owner-review" | "locked" | "published" | "archived";

export type IssueRecord = {
  id: string;
  number: string;
  title: string;
  theme: string;
  readerPromise: string;
  season: string;
  status: IssueStatus;
  launchTarget: string;
  nextAction: string;
  owner: string;
  cycleWeek: number;
  readiness: number;
  storyCount: number;
};

export type StoryRecord = {
  id: string;
  title: string;
  slug: string;
  section: EditorialSection;
  emotionalOutcome: string;
  relationship: IssueRelationship;
  issueId?: string;
  slot?: number;
  role: "Feature" | "Essay" | "Guide" | "Interview" | "Review" | "Visual essay" | "Service piece";
  owner: string;
  state: StoryState;
  nextAction: string;
  dueDate: string;
  rightsStatus: RightsStatus;
  whyTime: string;
  originalityPromise: string;
  currentRevisionId?: string;
  revisionFingerprint?: string;
  route?: string;
  progress: number;
};

export type ClaimRecord = {
  id: string;
  storyId: string;
  claim: string;
  kind: "Observed" | "Sourced fact" | "Interpretation" | "Recommendation";
  source: string;
  confidence: "High" | "Medium" | "Low";
  status: "verified" | "limit-needed" | "open";
};

export type RightsRecord = {
  id: string;
  storyId: string;
  asset: string;
  owner: string;
  requestedUse: string;
  evidence: string;
  status: RightsStatus;
  restriction?: string;
};

export type ReviewPacket = {
  storyId: string;
  revisionId: string;
  fingerprint: string;
  frozenAt: string;
  finalCopyStatus: string;
  sourcesStatus: string;
  rightsStatus: string;
  disclosureStatus: string;
  mediaStatus: string;
  seoTitle: string;
  description: string;
  canonical: string;
  schema: string;
  placement: string;
  launchAssets: string;
};

export type SubmissionRecord = {
  id: string;
  title: string;
  slug: string;
  section: EditorialSection;
  authorName: string;
  authorEmail: string;
  pitch: string;
  body: string;
  rightsAttested: boolean;
  disclosure: string;
  status: SubmissionStatus;
  nextAction: string;
  submittedAt: string;
  owner: string;
  storyId?: string;
  notes?: string;
};

export type EditorialSnapshot = {
  mode: "database" | "preview" | "degraded";
  storageNotice?: string;
  currentIssueId: string;
  issues: IssueRecord[];
  stories: StoryRecord[];
  submissions: SubmissionRecord[];
  claims: ClaimRecord[];
  rights: RightsRecord[];
  reviewPacket: ReviewPacket;
};

export const seededEditorialSnapshot: EditorialSnapshot = {
  mode: "preview",
  storageNotice: "Development preview data. Connect Neon Postgres before recording production decisions.",
  currentIssueId: "issue-001",
  issues: [
    {
      id: "issue-001",
      number: "01",
      title: "Founding Edition",
      theme: "Better Experiences Start Here",
      readerPromise: "A considered guide to meals, intimacy, and celebrations genuinely worth the reader's limited time.",
      season: "Autumn 2026",
      status: "owner-review",
      launchTarget: "2026-09-18",
      nextAction: "Lock the final three owner-review packets",
      owner: "Ross Rogers",
      cycleWeek: 6,
      readiness: 74,
      storyCount: 9,
    },
    {
      id: "issue-002",
      number: "02",
      title: "The Art of Celebration",
      theme: "How occasions become memories",
      readerPromise: "Help readers mark the moments that deserve more than an ordinary night.",
      season: "Winter 2026",
      status: "commissioning",
      launchTarget: "2026-12-04",
      nextAction: "Commission one Food feature and one intimacy essay",
      owner: "Ross Rogers",
      cycleWeek: 1,
      readiness: 18,
      storyCount: 4,
    },
    {
      id: "issue-003",
      number: "03",
      title: "Summer Nights",
      theme: "What begins after the heat breaks",
      readerPromise: "A field guide to lingering dinners, open-air rituals, and electric evenings.",
      season: "Summer 2027",
      status: "concept",
      launchTarget: "2027-06-11",
      nextAction: "Define section balance and reader promise",
      owner: "Ross Rogers",
      cycleWeek: 0,
      readiness: 6,
      storyCount: 2,
    },
    {
      id: "issue-004",
      number: "04",
      title: "Escape",
      theme: "Leaving well enough to return changed",
      readerPromise: "Experiences that make distance feel restorative rather than merely expensive.",
      season: "Autumn 2027",
      status: "concept",
      launchTarget: "2027-10-08",
      nextAction: "Hold until Summer Nights commissions are complete",
      owner: "Ross Rogers",
      cycleWeek: 0,
      readiness: 3,
      storyCount: 1,
    },
  ],
  stories: [
    {
      id: "story-001",
      title: "The Dinner That Makes Time Disappear",
      slug: "the-dinner-that-makes-time-disappear",
      section: "Food",
      emotionalOutcome: "Belonging",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 1,
      role: "Feature",
      owner: "Ross Rogers",
      state: "owner-review",
      nextAction: "Approve exact revision 017",
      dueDate: "2026-08-07",
      rightsStatus: "clear",
      whyTime: "It helps two people choose a table where attention—not spectacle—becomes the luxury.",
      originalityPromise: "Reported first-hand at six restaurants, judged by the quality of the shared hour rather than status or novelty.",
      currentRevisionId: "rev-fsa-017",
      revisionFingerprint: "7aa8f2c4…d91e",
      route: "/food/the-dinner-that-makes-time-disappear/",
      progress: 92,
    },
    {
      id: "story-002",
      title: "Desire Begins Before the Bedroom",
      slug: "desire-begins-before-the-bedroom",
      section: "Sex",
      emotionalOutcome: "Intimacy",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 4,
      role: "Essay",
      owner: "Ross Rogers",
      state: "sensitivity-review",
      nextAction: "Confirm contributor boundaries in the private consent record",
      dueDate: "2026-08-08",
      rightsStatus: "in-review",
      whyTime: "It replaces performance advice with a mature argument for attention, anticipation, and honest conversation.",
      originalityPromise: "A first-person essay supported by a consent educator and relationship therapist, without prescriptive health claims.",
      currentRevisionId: "rev-fsa-012",
      revisionFingerprint: "2f08b91e…e0a4",
      route: "/sex/desire-begins-before-the-bedroom/",
      progress: 78,
    },
    {
      id: "story-003",
      title: "The Cocktail That Starts a Celebration",
      slug: "the-cocktail-that-starts-a-celebration",
      section: "Alcohol",
      emotionalOutcome: "Celebration",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 7,
      role: "Guide",
      owner: "Ross Rogers",
      state: "standards-review",
      nextAction: "Add responsible-serving limit and verify recipe attribution",
      dueDate: "2026-08-09",
      rightsStatus: "in-review",
      whyTime: "It turns arrival into occasion with one hospitable ritual, without making alcohol the price of belonging.",
      originalityPromise: "One tested drink, an equally considered zero-proof variation, and a host-first service ritual.",
      currentRevisionId: "rev-fsa-009",
      revisionFingerprint: "c46d31aa…773b",
      route: "/alcohol/the-cocktail-that-starts-a-celebration/",
      progress: 72,
    },
    {
      id: "story-004",
      title: "A Table Set for Coming Home",
      slug: "a-table-set-for-coming-home",
      section: "Food",
      emotionalOutcome: "Belonging",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 2,
      role: "Visual essay",
      owner: "Mara Chen",
      state: "rights-blocked",
      nextAction: "Secure written license for three archive photographs",
      dueDate: "2026-08-06",
      rightsStatus: "blocked",
      whyTime: "It shows how ordinary objects and generous imperfection can make people want to stay.",
      originalityPromise: "An original visual essay built from one family table across three generations.",
      currentRevisionId: "rev-fsa-006",
      progress: 51,
    },
    {
      id: "story-005",
      title: "How to Ask for What You Want",
      slug: "how-to-ask-for-what-you-want",
      section: "Sex",
      emotionalOutcome: "Intimacy",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 5,
      role: "Service piece",
      owner: "Ross Rogers",
      state: "reporting",
      nextAction: "Complete second expert interview and source consent language",
      dueDate: "2026-08-12",
      rightsStatus: "in-review",
      whyTime: "It gives adults a humane vocabulary for replacing assumption with mutual curiosity.",
      originalityPromise: "Reported scripts and scenarios reviewed for consent, inclusivity, and clinical overreach.",
      currentRevisionId: "rev-fsa-004",
      progress: 44,
    },
    {
      id: "story-006",
      title: "Champagne Worth Saving For",
      slug: "champagne-worth-saving-for",
      section: "Alcohol",
      emotionalOutcome: "Celebration",
      relationship: "issue-bound",
      issueId: "issue-001",
      slot: 8,
      role: "Review",
      owner: "Nina Patel",
      state: "draft",
      nextAction: "Separate tasting observation from buying recommendation",
      dueDate: "2026-08-14",
      rightsStatus: "clear",
      whyTime: "It helps readers choose one bottle with enough character to become part of the story they tell later.",
      originalityPromise: "Blind tasting notes, current regional availability, and no gifted bottles.",
      currentRevisionId: "rev-fsa-003",
      progress: 58,
    },
    {
      id: "story-007",
      title: "The Long Lunch Is Not Dead",
      slug: "the-long-lunch-is-not-dead",
      section: "Food",
      emotionalOutcome: "Belonging",
      relationship: "inter-issue",
      role: "Guide",
      owner: "Ross Rogers",
      state: "scheduled",
      nextAction: "Confirm newsletter slot and preview deployment",
      dueDate: "2026-08-21",
      rightsStatus: "clear",
      whyTime: "It protects an unrushed afternoon for friendships that deserve more than a calendar hour.",
      originalityPromise: "Three personally tested places with current hours, booking details, and a reason to linger.",
      currentRevisionId: "rev-fsa-014",
      revisionFingerprint: "e840b174…bb2c",
      route: "/food/the-long-lunch-is-not-dead/",
      progress: 96,
    },
    {
      id: "story-008",
      title: "A Beer Garden at Golden Hour",
      slug: "a-beer-garden-at-golden-hour",
      section: "Alcohol",
      emotionalOutcome: "Celebration",
      relationship: "inter-issue",
      role: "Guide",
      owner: "Mara Chen",
      state: "research",
      nextAction: "Verify seasonal hours and non-alcoholic options",
      dueDate: "2026-08-29",
      rightsStatus: "not-required",
      whyTime: "It finds the places where open sky and unhurried company matter more than the tap count.",
      originalityPromise: "Current, geographically useful reporting with an explicit sober-participation lens.",
      progress: 29,
    },
    {
      id: "story-009",
      title: "The Hotel Room Built for Reconnection",
      slug: "the-hotel-room-built-for-reconnection",
      section: "Sex",
      emotionalOutcome: "Intimacy",
      relationship: "parked",
      role: "Review",
      owner: "Ross Rogers",
      state: "parked",
      nextAction: "Revisit when independent photography is available",
      dueDate: "2026-10-02",
      rightsStatus: "blocked",
      whyTime: "It examines whether a room's design can genuinely help two people become present with each other.",
      originalityPromise: "First-hand stay, no hosted access, and no claim that design can replace honest conversation.",
      progress: 18,
    },
  ],
  submissions: [],
  claims: [
    {
      id: "claim-001",
      storyId: "story-001",
      claim: "All six dining rooms were visited between May and July 2026.",
      kind: "Observed",
      source: "Reporting log + receipts",
      confidence: "High",
      status: "verified",
    },
    {
      id: "claim-002",
      storyId: "story-001",
      claim: "Published booking windows and average dinner duration remain current.",
      kind: "Sourced fact",
      source: "First-party booking pages, checked 04 Aug",
      confidence: "High",
      status: "verified",
    },
    {
      id: "claim-003",
      storyId: "story-003",
      claim: "The zero-proof variation offers the same balance and hosting ritual.",
      kind: "Recommendation",
      source: "Two editorial kitchen tests",
      confidence: "Medium",
      status: "limit-needed",
    },
    {
      id: "claim-004",
      storyId: "story-002",
      claim: "Anticipation can increase desire in long-term relationships.",
      kind: "Sourced fact",
      source: "Expert transcript + literature review",
      confidence: "Medium",
      status: "open",
    },
  ],
  rights: [
    {
      id: "right-001",
      storyId: "story-001",
      asset: "Lead dining-room photograph",
      owner: "FSA / commissioned photographer",
      requestedUse: "Worldwide, all FSA editorial and launch channels, perpetual",
      evidence: "Signed commission agreement RR-2407",
      status: "clear",
      restriction: "Credit adjacent to image",
    },
    {
      id: "right-002",
      storyId: "story-004",
      asset: "Family table archive — image 03",
      owner: "Likely Elena V.; authority unconfirmed",
      requestedUse: "Issue 01 editorial, newsletter, and organic social",
      evidence: "Request sent 30 Jul; no affirmative reply",
      status: "blocked",
      restriction: "Do not publish or preview externally",
    },
    {
      id: "right-003",
      storyId: "story-002",
      asset: "Contributor interview excerpts",
      owner: "Private contributor C-014",
      requestedUse: "Edited anonymous quotes in web story only",
      evidence: "Consent received; boundary confirmation pending",
      status: "in-review",
      restriction: "No identifying details or social promotion",
    },
  ],
  reviewPacket: {
    storyId: "story-001",
    revisionId: "rev-fsa-017",
    fingerprint: "sha256:7aa8f2c44b1f730d…d91e",
    frozenAt: "2026-08-05 16:42 PDT",
    finalCopyStatus: "2,184 words · frozen",
    sourcesStatus: "11 sources · all verified",
    rightsStatus: "4 records · all clear",
    disclosureStatus: "No gifted, hosted, sponsor, or affiliate relationship",
    mediaStatus: "6 assets · credits and alt text complete",
    seoTitle: "The Dinner That Makes Time Disappear | Food Sex Alcohol",
    description: "Six restaurants for the night when the table matters more than the reservation.",
    canonical: "https://foodsexalcohol.com/food/the-dinner-that-makes-time-disappear/",
    schema: "Article + BreadcrumbList",
    placement: "Founding Edition · Opening feature · Slot 01",
    launchAssets: "Newsletter, Instagram, and contributor copy frozen",
  },
};

export const cloneSeededEditorialSnapshot = (): EditorialSnapshot =>
  JSON.parse(JSON.stringify(seededEditorialSnapshot)) as EditorialSnapshot;
