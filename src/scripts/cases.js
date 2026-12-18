// IDs are permanent. Answer order here is low, intermediate, high.
const fields = {
  sales: [
    "Sales & accounts",
    "Key account manager|Sales representative|Account executive|Real estate agent|Business development|Realtor|Salesperson|Sales manager|Broker",
    "sales|account manager|seller|realt|broker|business development|account executive",
    "the forecast",
    "Vice President of Verbal Commitments",
    "Regional Director of Decomposition",
  ],
  tech: [
    "Technology & engineering",
    "Software engineer|Developer|IT support|Data analyst|Programmer|Product manager|Technician|Systems administrator",
    "engineer|software|developer|programmer|data |technician|product manager|^it\\b|sysadmin|devops",
    "the incident report",
    "Principal Architect of Temporary Fixes",
    "Chief Permanently Out of Office Officer",
  ],
  education: [
    "Teaching & education",
    "Teacher|Professor|Tutor|Lecturer|School principal|Teaching assistant|Instructor",
    "teach|professor|educat|tutor|lectur|instructor|school",
    "the attendance sheet",
    "Dean of Incomplete Explanations",
    "Director of Historical Human Resources",
  ],
  service: [
    "Restaurants & hospitality",
    "Server|Chef|Barista|Bartender|Cook|Restaurant manager|Host|Waiter|Waitress",
    "chef|cook|waiter|waitress|bartend|barista|server|hospitality|restaurant|cater|baker",
    "the reservation book",
    "Deputy Director of Table Turnover",
    "Executive Vice President of Compost",
  ],
  general: [
    "General / other",
    "Student|Caregiver|Retired|Between jobs|Prefer to skip",
    "",
    "the paperwork",
    "Commissioner of Acceptable Excuses",
    "Senior Nutrient Redistribution Specialist",
  ],
};
const cases = {
  sales: `forecast|A buyer says “Let’s circle back after the holidays.” What goes into your forecast?|Nothing until I have a purchase order.|January, with a reminder to call in December.|Closed won. They said “let’s.”
discount|Procurement wants another 10% off. Your counteroffer?|A longer term|Split the difference|Throw in my commission
renew|The renewal is tomorrow. Your sponsor left. Who gets the call?|The new budget owner|The last active user|The sponsor’s voicemail
pipeline|Your pipeline review starts in two minutes. What moves?|Deals with signed terms|A promising demo|The width of the chart
demo|The demo freezes. What do you show next?|A recorded walkthrough|A customer story|Our uptime guarantee
lead|Two reps claim the same lead. Which record survives?|The verified contact|The first entry|Both. We need volume
quota|You’re one deal short at quarter end. Who gets an email?|A buyer awaiting terms|A dormant lead|My personal address
champion|Your contact loves the pitch but lacks signing authority. Next step?|Meet the signer|Send a summary upstairs|Promote the contact in CRM
territory|A prospect straddles two territories. How do you split credit?|Check contract address|Offer half each|Both book the full amount
rfp|An RFP requires a feature due next year. What do you enter?|Unavailable today|Roadmap attached|Available in principle
trial|A free trial ends with zero logins. What do you offer?|Guided setup|One more week|An enterprise upgrade
objection|The buyer says the competitor costs less. What do you compare?|Total contract cost|Monthly rates|Logo sizes
email|A cold email gets an automatic reply. Your next move?|Note the return date|Try a colleague|Report a response
quote|The quote expired yesterday. What goes to finance?|Updated pricing|An extension request|Yesterday’s calendar
bundle|The buyer wants one seat. What do you propose?|One seat|A team pilot|A regional license
churn|A customer exports all their data. What do you log?|Renewal risk|A check-in|Record engagement
booth|A conference badge scan earns a tote. How do you qualify the lead?|Ask about a project|Add to follow-up|Send a contract
region|A client asks for local references. Who gets listed?|Consenting clients nearby|A national partner|Our local sales office
target|Management doubles the target. What changes first?|Coverage plan|Call volume|Probability settings
legal|Legal returns a contract covered in red. What is the close date?|Pending review|End of month|Today, in pencil
referral|A buyer offers an introduction. What do you send?|A short forwardable note|A deck|An invoice
seat|A client uses 12 of 90 seats. Renewal strategy?|Right-size the plan|Schedule training|Pitch 90 more
discovery|You get ten minutes with the CFO. How do you open?|Ask about costs|Share a case study|Read our founding story
po|A purchase order has the wrong currency. What happens?|Request correction|Ask finance|Choose the larger number
upsell|Support has an open escalation. What happens to your upsell call?|Resolve the issue first|Combine agendas|Rename the bug Premium
calendar|The prospect declines your meeting. What goes in CRM?|Follow-up needed|Timing uncertain|Decision received
vertical|A lead asks if you serve their industry. You have one client. Your claim?|One relevant reference|An emerging specialty|Market leadership
margin|Shipping wipes out your margin. How do you price delivery?|Quote actual freight|Share the cost|Leave it for operations
pilot|The paid pilot needs success criteria. What counts?|Agreed savings|Weekly use|Attendance at kickoff
lostdeal|A buyer signs elsewhere. What is the loss reason?|Ask for feedback|Competitive pricing|Temporary success elsewhere`,
  tech: `prod|A bug only happens in production. What do you open?|A trace|A sandbox replica|A ticket against production
merge|A merge conflict spans 400 lines. Which side wins?|Review both|Call the author|Mine has more lines
deploy|The deploy turns the dashboard red. First click?|Rollback|Refresh|Change theme
cache|Customers still see yesterday’s price. What gets flushed?|The affected key|The entire cache|The complaint queue
test|A test fails every third run. Your fix?|Isolate the race|Retry once|Run it twice
password|A shared password appears in a commit. What now?|Rotate it|Call security|Rename the repository
latency|The average is fine. Users say it’s slow. Check what?|Tail latency|Regional averages|User patience
ticket|An urgent ticket says “broken.” What do you request?|Reproduction steps|A screenshot|A more precise adjective
estimate|An undocumented integration needs an estimate. What do you send?|A range with risks|Two sprints|A date from last year
docs|The setup guide fails at step one. What do you change?|The guide and test|The onboarding email|Start numbering at two
backup|The backup job is green. How do you prove recovery works?|Restore a copy|Check the file size|Print the green check
alert|The pager goes off every hour. What do you tune?|The failing service|The threshold|My hearing
disk|Storage hits 95%. What gets reviewed first?|Retention policy|Log sizes|The remaining 5%
null|A report contains missing dates. What do you display?|Unknown|A dash|January 1970
review|A pull request changes 90 files. How do you review it?|Ask for smaller changes|Sample key files|Approve the summary
version|Two services require different library versions. First move?|Check compatibility|Pin both|Install the newer logo
sprint|The sprint ends with half a feature. What ships?|A tested slice|A preview flag|The release notes
logs|A log line repeats a million times. Next step?|Trace the loop|Sample the logs|Celebrate throughput
schema|A column needs renaming without downtime. What’s your plan?|Migrate in stages|Book maintenance|Announce a spelling update
chart|A dashboard loses its data feed. What should it show?|Data unavailable|Last reading with date|A steady zero
branch|A branch has drifted for months. How do you revive it?|Reconcile changes|Restart the feature|Rename it main
loop|The batch job never finishes. What do you inspect?|Exit conditions|Resource limits|The definition of finished
scope|Design adds a fourth screen mid-build. What changes?|Agree on scope|Move the milestone|Call it a modal
incident|An outage ends before anyone responds. What gets filed?|A timeline|A short note|An uptime record
query|A query scans a million rows per click. What do you examine?|The query plan|Instance size|The click rate
access|A contractor needs one report. What do you provision?|Read-only report access|A supervised session|An admin account
release|The release has no changelog. Where do you look?|Merged changes|Team chat|Customer reviews tomorrow
timezone|Two servers disagree on midnight. What do you standardize?|UTC timestamps|The display zone|Lunch
mobile|A button vanishes on narrow screens. How do you verify the fix?|Test several widths|Resize a window|Rotate the spec
dependency|A package is deprecated. What goes on the backlog?|Migration with tests|A compatibility check|Suppress the warning`,
};
cases.education = `bell|The bell rings halfway through the example. What goes on the board?|Tomorrow’s starting point|A quick summary|The answer
essay|Three essays share the same unusual typo. What do you compare?|Draft histories|Bibliographies|Handwriting on the covers
rubric|The rubric adds up to 105. What changes?|Correct and explain it|Offer extra credit|Introduce an A++
projector|Your projector fails before a map lesson. What comes out?|An atlas|A marker|Interpretive geography
trip|The museum cancels tomorrow’s field trip. What replaces it?|A virtual tour|An exhibit in class|A tour of the parking lot
late|A student submits a blank attachment. What do you request?|The original file|A new upload|An artist statement
lab|Your lab has fewer stations than groups. How do you schedule it?|Rotate stations|Combine groups|Assign theoretical equipment
quiet|Nobody responds to the first question. What next?|Give thinking time|Pair discussion|Answer in a different voice
sub|You need a substitute tomorrow. What do you leave?|Plans and seating chart|A practice sheet|A note saying good luck
library|Every copy of the class novel is checked out. What do you use?|A licensed excerpt|A read-aloud|The back cover
mark|A correct answer uses an unfamiliar method. How do you grade it?|Check the reasoning|Ask for a demonstration|Mark it geographically incorrect
deskplan|The seating plan puts two pupils in one seat. What moves?|The seating chart|A spare desk|The definition of capacity
group|One name appears on every slide of a group project. What do you assess?|Individual contributions|A group reflection|Slide count
break|Recess ends during a lively debate. How do you resume?|Record the open question|Take a quick vote|Declare recess the winner
exam|A test question has two valid answers. How do you score it?|Accept both|Drop the question|Award for guessing my favorite
parents|A conference runs over and another family is waiting. What now?|Arrange a follow-up|Summarize next steps|Start a panel
board|The last marker runs dry. What’s the backup?|Document camera|Paper handouts|Trace letters in the air
reading|Half the class missed the reading. What opens discussion?|A key passage|A recap|A quiz on the title
copy|The copier jams at page 29 of 30. What do you distribute?|A digital final page|Paired copies|A cliffhanger
gradebook|The gradebook shows a missing score as zero. What changes?|Correct the entry|Flag it for review|Lower the average
homework|A parent asks why the worksheet took two hours. What do you review?|Workload and instructions|The first problem|The household clock
syllabus|Your syllabus lists a holiday as an exam date. What gets updated?|Every calendar|The class announcement|The holiday
fraction|A student asks when fractions matter. What do you use?|A recipe|A pie chart|My remaining patience
assembly|An assembly cuts the lesson to ten minutes. What survives?|One learning goal|A warm-up|Roll call and dismissal
quiz|The online quiz closes early. What’s your response?|Reopen with equal time|Offer a makeup|Grade typing speed
name|Two students share a name. How do you return work?|Private student IDs|Ask each privately|A coin toss
source|An essay cites a book you cannot locate. What do you ask for?|Edition and page|Research notes|A sequel
attendance|A remote student loses connection. How do you confirm participation?|Use submitted work|Follow up later|Count the frozen image
chalk|Yesterday’s equations must stay on the board. Where does today’s lesson go?|A second surface|A handout|Between the fractions
term|The final unit won’t fit before vacation. What do you prioritize?|Core objectives|An overview|Faster speaking`;
cases.service = `rush|Six tables sit down at once. What happens first?|Greet and stagger orders|Bring water around|Turn off the doorbell
tickettime|A kitchen ticket hits 30 minutes. Who hears first?|Check with the line|Update the server|The anniversary committee
menu|The last special just sold. What changes?|Update the till and team|Tell the next table|Its market price
walkin|A party of eight arrives without a booking. What do you quote?|A realistic wait|The next opening|Five restaurant minutes
foam|The latte art collapses. What do you serve?|A fresh pour|A plain latte|A seasonal fog design
check|A table wants six separate checks. What do you use?|Seat numbers|Itemized receipts|A raffle
eggs|Brunch service runs out of eggs. What do you offer?|Available alternatives|A shorter menu|A deconstructed omelet
floor|A server calls out before dinner. How do you divide the floor?|Rebalance sections|Limit bookings|Promote the coat rack
glass|The bar is out of tall glasses. What’s the plan?|Run a wash cycle|Offer a suitable glass|Rename everything short
garnish|The garnish delivery is missing. What gets changed?|Agree on a substitute|Omit it and explain|Call it invisible parsley
toast|The toast comes up before the eggs. How do you time the next order?|Coordinate the fire|Ask for a cue|Send breakfast in chapters
reservation|Two couples booked the window table. What do you offer?|Choices and wait times|A nearby table|A photograph of the view
linen|The linen truck is late. What goes on tables?|Clean spare settings|Paper napkins|A minimalist concept
special|A diner asks about a dish you haven’t tried. Who do you consult?|The chef|A colleague|The font on the menu
bar|Happy hour ends with a queue at the bar. What do you check?|Order times and policy|The manager|The slowest clock
coffee|The grinder changes between shots. What do you measure?|Dose and extraction|Taste a sample|Customer alertness
tip|A guest asks how tips are split. What do you reference?|The written policy|The shift lead|A pie chart on a napkin
delivery|The courier arrives before the food is ready. What do you give them?|An accurate estimate|A seat|An empty bag for practice
cake|A birthday cake arrives without candles. What do you find?|Spare candles|A written greeting|A staff member named Wick
stock|Inventory says twelve bottles. You count ten. What do you reconcile?|Sales and breakage|A second count|Bottle optimism
host|A party of four becomes seven. Where do you seat them?|Check larger tables|Offer a split|List three as luggage
soup|A guest sends soup back cold. What do you arrange?|A fresh hot serving|A replacement dish|A summer menu
closing|A table settles in near closing. What do you communicate?|Last order times|Kitchen availability|The sunrise forecast
tray|A tray is one plate short of a complete table. What do you check?|The pass and ticket|Ask the runner|Whether anyone ordered suspense
prep|The lunch rush used tomorrow’s prep. What gets updated?|Prep list and counts|The shift note|Tomorrow’s expectations
waitlist|Two guests have identical names on the waitlist. What do you use?|Booking references|Party sizes|A dramatic pause
room|A guest requests a quiet room. What do you check?|Available sections|Off-peak times|The volume of the menu
shift|The next shift inherits an open tab. What do you hand over?|Itemized transfer|A verbal summary|A mystery
waste|Plates keep returning with the same side untouched. What do you review?|Guest feedback and portions|The plating|The plate color
register|The till is short at close. What gets counted again?|Cash and receipts|The change drawer|The hours until opening`;
cases.general = `keys|You find a key with no label. Where does it go?|Lost property|A labeled drawer|My collection
rain|The forecast says rain just as you leave. What do you take?|An umbrella|A jacket|A screenshot of yesterday
parcel|A package arrives for a neighbor. What next?|Check the address|Message the neighbor|Start a mail room
menuplan|You have three leftovers and one lunch. How do you choose?|Check the dates|Pick the easiest|Make a tasting menu
calendarplan|Two appointments overlap. What do you move?|The flexible one|Ask for new times|The clock
battery|Your battery hits 2% outside. What do you do?|Save directions|Switch to low power|Film the final minute
flatpack|A flat-pack shelf has two spare screws. What do you check?|The diagram|The wobble|The return policy
umbrella|The umbrella stand contains three like yours. What identifies it?|My initials|A familiar scratch|My immediate need
remote|The remote stops working. First move?|Check batteries|Use the buttons|Press harder
birthday|You remember a birthday a day late. What do you send?|An honest belated wish|A phone call|A calendar correction
calendarinvite|An invitation lacks a location. What do you ask for?|An address|A landmark|Travel expenses
bus|Your bus changes routes midweek. What do you consult?|The new timetable|A fellow rider|The old timetable louder
cart|The grocery cart pulls left. What’s your strategy?|Swap carts|Adjust my grip|Shop clockwise
plantpot|The new lamp has no instructions. How do you assemble it?|Find the model guide|Ask the shop|Use the box as a lamp
coat|Rain starts while laundry is drying outside. What moves?|The laundry|The drying rack|Laundry day
timer|Two kitchen timers ring together. Which dish is ready?|Check each dish|Check my notes|The louder one
tripbag|You have one carry-on for a week. What goes in first?|Essentials|Versatile clothing|A smaller suitcase
mail|A letter arrives marked urgent after its deadline. What do you do?|Contact the sender|Check the postmark|File it under history
charger|One cable fits every device in the house. Where does it live?|A charging station|My bag|Witness protection
list|You forgot the shopping list. What do you buy?|Known essentials|Usual items|A new notebook
fold|A fitted sheet defeats you. How do you store it?|Tuck corners together|Roll it up|Call it a pillow
noise|A strange noise comes from the fridge. What do you check?|The manual|The door seal|The acoustics
pen|A borrowed pen turns up at home. What’s the plan?|Return it|Put it by the door|Begin a stationery business
clock|The microwave clock blinks after an outage. What time goes in?|The correct time|Approximately now|A more convenient hour
books|Your bookshelf fills up. What goes next?|Donate old books|Stack horizontally|Buy a book on storage
shoes|New shoes squeak on every step. What do you try?|Check the soles|Wear them in|Walk to a beat
puzzle|One puzzle piece is missing. Where do you look?|Under the table|Inside the box|The complaints department
bike|Your bike seat slips. What gets adjusted?|The clamp|Ask a mechanic|My height expectations
mirror|The mirror arrives with a mark. What do you inspect?|Protective film|The receipt|My reputation
phonecall|An unknown number calls during dinner. What happens?|Let voicemail answer|Check the number|Offer them a seat`;
