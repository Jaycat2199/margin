// Margin library. Two kinds of book, never mixed:
//   kind 'classic': public-domain books, made only of verbatim excerpt cards already in cards.js (referenced by card id).
//   kind 'summary': modern books, key ideas written in Margin's own words. Never quote sentences from these books.
// An idea is either a card id from cards.js ('c62') or a new idea [title, what it means, try this].
// New ideas get ids from their book and position, so append ideas at the end of a book and never reorder them.
// full:true means texts/<id>.json holds the whole public-domain text for the reader (built by tools/convert.py).
const BOOKS=[
{id:'meditations',kind:'classic',full:true,area:'life',title:`Meditations`,author:`Marcus Aurelius`,year:`c. 170–180`,col:'#7a4b2a',
why:`The private notebook of a Roman emperor, written to keep himself steady. Translated by George Long (1862).`,
ideas:['c205','c201','c209','c202','c208','c203','c204','c206','c210','c207']},
{id:'enchiridion',kind:'classic',full:true,area:'life',title:`The Handbook and Discourses`,author:`Epictetus`,year:`c. 108`,col:'#37474f',
why:`A former slave turned teacher on the one skill that matters most: telling what is up to you from what is not.`,
ideas:['c211','c31','c212','c213']},
{id:'seneca-letters',kind:'classic',full:true,area:'life',title:`Letters to Lucilius`,author:`Seneca`,year:`c. 65`,col:'#8a2b2b',
why:`Letters of practical advice from a Roman statesman to a younger friend, on time, worry and how to live.`,
ideas:['c214','c32','c215','c216','c217']},
{id:'walden',kind:'classic',full:true,area:'life',title:`Walden`,author:`Henry David Thoreau`,year:`1854`,col:'#2e5e4e',
why:`Two years living simply in a cabin by a pond, and what it taught about what a life actually needs.`,
ideas:['c224','c223','c225','c226','c227']},
{id:'franklin',kind:'classic',full:true,area:'life',title:`The Autobiography`,author:`Benjamin Franklin`,year:`1791`,col:'#1f5f7a',
why:`A self-made printer, scientist and statesman on his plan for building character and getting on with people.`,
ideas:['c230','c231','c232','c228','c229']},
{id:'emerson-essays',kind:'classic',full:true,area:'life',title:`Essays: First Series`,author:`Ralph Waldo Emerson`,year:`1841`,col:'#6b3f7a',
why:`Essays on trusting your own judgement, friendship and growth, including the famous "Self-Reliance".`,
ideas:['c219','c222','c218','c220','c221']},
{id:'talks-teachers',kind:'classic',full:true,area:'life',title:`Talks to Teachers on Psychology`,author:`William James`,year:`1899`,col:'#3b3f8f',
why:`The founder of American psychology on habit, effort and how to make a resolution stick.`,
ideas:['c236','c237','c238','c239']},
{id:'analects',kind:'classic',full:true,area:'life',title:`The Analects`,author:`Confucius`,year:`c. 5th century BC`,col:'#b8461b',
why:`Short sayings on learning, character and how to behave well. Translated by James Legge (1861).`,
ideas:['c247','c246','c248','c249']},
{id:'aesop',kind:'classic',full:true,area:'life',title:`Aesop's Fables`,author:`Aesop`,year:`c. 6th century BC`,col:'#5d4037',
why:`Short animal stories that have taught the same lessons about patience, greed and pride for two and a half thousand years.`,
ideas:['c338','c339','c340','c341','c342','c343','c344','c345','c346','c347','c348','c349','c350']},

{id:'atomic-habits',kind:'summary',area:'life',title:`Atomic Habits`,author:`James Clear`,year:`2018`,col:'#c2185b',
why:`A practical system for building good habits and breaking bad ones, one small change at a time.`,
ideas:[
[`Tiny gains compound`,`Getting slightly better each day barely shows at first, but small improvements multiply over months and years. Habits work like compound interest: the results of what you repeat arrive late, then all at once.`,`Pick one habit and ask what a slightly better version of it looks like today. Do just that.`],
[`Fix the system, not the goal`,`People who succeed and people who fail often have the same goals, so the goal is not what separates them. What changes results is the system: the daily process that produces the outcome. Goals set the direction; systems make the progress.`,`Take one goal and write down the daily process that would produce it. Judge your week by whether you ran the process.`],
[`Every action is a vote for who you are`,`The most lasting habit change starts with identity, not outcomes. Each time you act, you cast a vote for the kind of person you are becoming. With enough votes the new identity feels true, and the habit holds.`,`Instead of aiming to run a marathon, decide you are a runner, then ask what a runner would do today.`],
[`Make it obvious, attractive, easy and satisfying`,`Every habit runs through a loop of cue, craving, response and reward. To build a habit, make the cue obvious, the habit attractive, the action easy and the result satisfying. To break one, turn each around: invisible, unattractive, difficult, unsatisfying.`,`Score a habit you want against the four, and fix the weakest one first.`],
'c62',
[`Start with two minutes`,`A new habit should take less than two minutes to begin: reading thirty pages a night becomes reading a single page. The point is to master showing up, because a habit has to exist before it can be improved.`,`Shrink the habit you keep skipping to a two-minute version and do only that for a week.`],
[`Design your surroundings`,`Your environment often beats your motivation. Make the cues for good habits visible and the path to them easy, and put friction between you and bad habits by hiding the cue or adding steps.`,`Tonight, put the thing you want to use in plain sight and move the thing you want to avoid out of the room.`],
[`Never miss twice`,`Missing once is an accident; missing twice is the start of a new habit. You do not need a perfect record, only a quick return after a slip.`,`When you skip a day, plan your very next session straight away, even a tiny one.`]]},

{id:'thinking-fast-slow',kind:'summary',area:'life',title:`Thinking, Fast and Slow`,author:`Daniel Kahneman`,year:`2011`,col:'#00695c',
why:`A Nobel-winning psychologist on the two ways we think and the predictable mistakes that follow.`,
ideas:[
[`Two systems in your head`,`Kahneman describes two modes of thinking. System 1 is fast, automatic and intuitive; System 2 is slow, effortful and deliberate. System 1 runs most of the time and is usually right, but it makes predictable errors that System 2 is often too lazy to check.`,`Before an important decision, ask whether you are answering from a gut feeling, and whether this one deserves slowing down.`],
[`What you see is all there is`,`The fast mind builds the most coherent story it can from whatever information is in front of it, and ignores what is missing. Feeling confident comes from a story that hangs together, not from having enough evidence.`,`When you feel sure, ask what you would need to know that you do not have.`],
'c22','c54','c112','c114',
[`Use the outside view for plans`,`We plan from the inside, picturing the details of our own project going well. This planning fallacy makes estimates far too optimistic. The fix is the outside view: look at how long similar projects actually took and what they actually cost.`,`Before estimating, find three similar past projects and start from their real results.`],
'c20']},

{id:'influence',kind:'summary',area:'life',title:`Influence`,author:`Robert Cialdini`,year:`1984`,col:'#ef6c00',
why:`A psychologist's tour of the mental shortcuts that make people say yes, and how to notice them being used on you.`,
ideas:[
'c103',
[`Small commitments grow`,`Once people take a stand, even a small one, they feel pressure to stay consistent with it. A first small yes, especially one that is active, public and freely chosen, makes a bigger yes more likely later.`,`When you feel pushed to agree, ask whether you would say yes if you had not already agreed to the small thing.`],
'c104','c308',
[`We defer to authority`,`People tend to follow anyone who looks like an authority, and the signs can be thin: a title, a uniform, a confident manner. It is a useful shortcut that is easy to exploit.`,`Before following an expert, ask two things: is this person really an expert on this, and how honest are they likely to be here?`],
[`Scarcity makes things look better`,`Things seem more valuable when they are rare or about to run out, and losing a freedom makes us want it more. Limited numbers and deadlines are classic ways to rush a decision.`,`When you feel the rush of a last chance, ask whether you want the thing for what it does or just to have it.`]]},

{id:'gtd',kind:'summary',area:'life',title:`Getting Things Done`,author:`David Allen`,year:`2001`,col:'#455a64',
why:`A method for getting everything out of your head and into a system you trust, so your mind is free to think.`,
ideas:[
'c42',
[`Decide the very next action`,`Vague items like "sort out the car" sit on lists for months. For each one, decide the next physical, visible action: a call, an email, a search. Once that is clear, the item starts to move.`,`Rewrite the three oldest items on your list as next actions.`],
'c61',
[`A project is anything with more than one step`,`Allen counts any outcome that needs more than one action as a project. Keep a list of them, each with at least one next action, so none of them quietly stalls.`,`List every outcome you have committed to that needs more than one step. Most people find dozens.`],
[`Sort actions by where you can do them`,`Group next actions by context: at the computer, on the phone, at home, out on errands. Wherever you are, you then see only what you can actually do there.`,`Split your to-do list into three or four contexts and use the one that fits where you are.`],
[`Review it every week`,`Once a week, empty your inboxes, update your lists and look at what is coming up. The review keeps the system trusted; without it, things start creeping back into your head.`,`Book a recurring hour this week for your review.`]]},

{id:'seven-habits',kind:'summary',area:'life',title:`The 7 Habits of Highly Effective People`,author:`Stephen Covey`,year:`1989`,col:'#2340d8',
why:`Seven habits of character, from taking charge of your own life to working well with other people.`,
ideas:[
[`Be proactive`,`Between what happens to you and how you respond, there is a choice. Proactive people spend their energy on their circle of influence, the things they can actually affect, rather than their wider circle of concern.`,`List what is worrying you. Cross out what you cannot influence, and take one action on what you can.`],
[`Begin with the end in mind`,`Decide what you want your life to stand for, then let that guide your daily choices. Covey asks readers to picture what they would want people to say about them at the end of their life, and to write a personal mission statement.`,`Write three sentences on what you hope the people closest to you would say about you one day.`],
'c60',
[`Think win-win`,`Look for agreements where both sides gain, instead of assuming someone has to lose. If no such deal exists, Covey suggests agreeing not to make one at all rather than forcing a bad deal.`,`Before your next negotiation, write down what a good result would look like for the other person.`],
[`Seek first to understand`,`In most conversations we are busy preparing our answer while the other person is still talking. Covey asks you to listen until you could explain their view to their satisfaction, and only then make your own case.`,`In your next disagreement, sum up the other person's view and ask if you have it right before you reply.`],
[`Synergize`,`When people who see things differently respect and build on those differences, they can reach a third option that is better than either of their starting points.`,`When two ideas clash, ask: is there an option better than both?`],
'c373']},

{id:'frankl',kind:'summary',area:'life',title:`Man's Search for Meaning`,author:`Viktor Frankl`,year:`1946`,col:'#4e342e',
why:`A psychiatrist's account of surviving the Nazi concentration camps, and his conviction that meaning helps people endure almost anything.`,
ideas:[
[`You can still choose your attitude`,`Frankl saw that even in the camps, when almost everything had been taken away, people kept one freedom: how they responded to what was happening to them. Some used it to comfort others and give away their last piece of bread.`,`In a situation you cannot change, ask what response you would be proud of later.`],
[`Meaning comes from three places`,`Frankl found meaning in three things: creating a work or doing a deed, experiencing something or loving someone, and the attitude we take toward suffering we cannot avoid.`,`Write down one source of meaning in your life for each of the three.`],
[`A reason to keep going`,`Prisoners who had something in the future to live for, a person waiting or work still to finish, were more likely to hold on. Frankl often cited Nietzsche's point that a person with a why can bear almost any how.`,`Name who or what is waiting for you, and keep it somewhere you will see it on hard days.`],
[`Do not aim at success`,`Frankl warned that the more you aim straight at success or happiness, the more you miss it. Both follow as side effects of giving yourself to a cause or a person.`,`Swap one goal about how you want to feel for one about what you want to give.`]]},

{id:'deep-work',kind:'summary',area:'business',title:`Deep Work`,author:`Cal Newport`,year:`2016`,col:'#1a237e',
why:`Why focused, undistracted work is becoming rare and valuable, and how to build your days around it.`,
ideas:[
[`Deep work is rare and valuable`,`Deep work is focused, distraction-free effort that stretches your ability. Shallow work is the logistics, such as email, messages and routine meetings, that can be done while distracted. As deep work becomes rarer, people who can do it become more valuable.`,`Estimate how many hours of truly deep work you did last week. That is your baseline.`],
'c82',
[`Pick a depth routine that fits your life`,`Newport describes four ways to fit deep work in: cut out almost everything else; set aside whole days or weeks for depth; keep the same block every day; or dive in whenever a gap appears. The daily block suits most jobs.`,`Choose one approach and put it in your calendar for the next two weeks.`],
[`Make focus a ritual`,`Willpower runs out, so rituals carry you instead. Decide in advance where you will work, for how long, what is off limits (phone, inbox) and what you need to hand.`,`Write your answers on a card and follow it the next time you sit down to focus.`],
[`Get comfortable with boredom`,`If you reach for your phone at every pause, your mind comes to need constant novelty and focus gets harder. Newport suggests scheduling the times you go online, and staying offline outside them.`,`Next time you are waiting in a queue, leave your phone in your pocket.`],
[`Choose tools like a craftsman`,`Do not adopt a tool just because it offers some benefit. Keep it only if what it does for the things that matter most clearly outweighs what it costs you.`,`Leave one social network for 30 days without announcing it. Afterwards, ask whether anything got worse and whether anyone noticed.`],
[`End the day with a shutdown ritual`,`At the end of work, check every open task has a plan or a place, glance at tomorrow, then mark the end with a set phrase. Letting work go completely in the evening helps your mind recover for the next day.`,`Tonight, take five minutes to close every open loop on paper, then call the day done.`]]},

{id:'never-split',kind:'summary',area:'business',title:`Never Split the Difference`,author:`Chris Voss`,year:`2016`,col:'#bf360c',
why:`A former FBI hostage negotiator's techniques for negotiating, based on emotion and empathy rather than logic.`,
ideas:[
[`Tactical empathy first`,`Voss argues that negotiation is not mainly about logic. Start by understanding how the other side feels and sees things, and show them you understand. People who feel understood calm down and open up.`,`Before your next tough conversation, write down how the other person probably feels about it.`],
'c68','c8',
[`Get ahead of the worst they think`,`Before the other side can raise them, list the worst things they might be thinking about you or your request, and say them out loud yourself. Naming the negatives early takes the sting out of them.`,`Open a hard conversation by naming the objection you fear most, in your own words, before they do.`],
[`Aim for "that's right"`,`"You're right" is often a polite way of ending a conversation. When someone says "that's right", they feel truly understood, and that is when they start to move. Sum up their position so well that they say it.`,`Summarise the other side's view, including the feelings behind it, and keep going until they agree you have it.`],
[`Let them say no`,`Pushing for yes makes people defensive. Saying no makes them feel safe and in control, and shows what they actually want. A question that invites a no, such as asking whether now is a bad time, often keeps things moving.`,`Rephrase your next request as a question that is easy to say no to.`],
'c67']},

{id:'getting-to-yes',kind:'summary',area:'business',title:`Getting to Yes`,author:`Roger Fisher & William Ury`,year:`1981`,col:'#006064',
why:`Principled negotiation from the Harvard Negotiation Project: reach wise agreements without damaging the relationship.`,
ideas:[
'c71','c70',
[`Invent options for mutual gain`,`Most people negotiate as if there were one fixed pie and one right answer. Separate inventing from deciding: come up with many options first, without committing, and look for ones that cost you little but mean a lot to the other side.`,`Before your next negotiation, write five possible deals, including at least one that gives both sides more.`],
[`Insist on objective criteria`,`Instead of a contest of wills, agree on a fair standard to decide by, such as market value, precedent or expert opinion. Then neither side has to give in to the other, only to a fair principle.`,`Ask: what standard would make this fair to both of us?`],
'c69']},

{id:'high-output',kind:'summary',area:'business',title:`High Output Management`,author:`Andy Grove`,year:`1983`,col:'#283593',
why:`Intel's long-time leader on management as a craft, built on one idea: a manager's output is the output of their team.`,
ideas:[
'c270',
[`Spend your time where leverage is high`,`A manager's activities differ hugely in their effect. High-leverage ones reach many people or last a long time: training, a key decision, the right information at the right moment. Low-leverage ones fill the day without changing much.`,`Mark the one activity in tomorrow's calendar with the most leverage, and protect it.`],
[`Pair your measures`,`Any number you watch changes behaviour, sometimes in the wrong direction. Grove paired each measure with another that guards against overdoing it, such as output alongside quality.`,`For each number your team tracks, name what could go wrong if people chase it, and track that too.`],
'c75','c271',
[`Objectives with key results`,`Grove's planning system answers two questions: where do I want to go (the objective), and how will I know I am getting there (key results that can be checked). It later spread from Intel to Google and many others as OKRs.`,`Write one objective for this quarter, with two or three key results you could tick off.`],
[`Training is the manager's job`,`Grove counted training among the highest-leverage things a manager can do: a few hours of preparation improve the work of many people for years. He thought managers themselves, not outside trainers, should do it.`,`Pick one thing your team keeps getting wrong and run a short session on it yourself.`]]},

{id:'good-to-great',kind:'summary',area:'business',title:`Good to Great`,author:`Jim Collins`,year:`2001`,col:'#c62828',
why:`A study of companies that went from ordinary results to great ones that lasted, and what they had in common.`,
ideas:[
'c267','c268',
[`Face the brutal facts, keep the faith`,`The great companies confronted the hardest facts of their situation while keeping complete faith that they would win in the end. Collins calls this the Stockdale Paradox, after a prisoner of war who survived by holding both at once.`,`Write down the hardest truth about your situation, and next to it, why you will still come through.`],
[`Find your hedgehog concept`,`The great companies found where three circles overlap: what they could be the best in the world at, what drove their economics, and what they cared about deeply. Then they stuck to it.`,`Draw the three circles for your work or business. What sits in the middle?`],
[`Turn the flywheel`,`No breakthrough came from one big moment. It came from pushing a heavy flywheel in a consistent direction, turn after turn, until momentum built. Companies that failed lurched from one new programme to the next instead.`,`Name the few steps that build momentum when repeated, and stop starting new initiatives for a month.`],
[`Discipline, with freedom inside it`,`The great companies hired self-disciplined people and gave them freedom inside clear boundaries, so they needed less hierarchy and fewer controls. They also kept stop-doing lists alongside their to-do lists.`,`Start a stop-doing list with three things you will no longer do.`]]},

{id:'lean-startup',kind:'summary',area:'business',title:`The Lean Startup`,author:`Eric Ries`,year:`2011`,col:'#2e7d32',
why:`How to build a new product or business when you do not know the answers yet: learn fast and waste less.`,
ideas:[
[`Learning is the real progress`,`For a startup, progress is not features shipped or hours worked but validated learning: evidence from real customers about what they value. Effort that teaches you nothing is waste.`,`Write the riskiest assumption in your plan, and how you could test it this week.`],
'c311','c310',
[`Beware vanity metrics`,`Totals that only go up, such as all-time sign-ups, feel good but do not tell you whether your changes work. Ries prefers actionable metrics, such as cohorts and split tests, that link cause to effect.`,`Replace one running total in your reports with a rate for each month's new customers.`],
[`Pivot or persevere`,`At regular points, decide honestly whether your strategy is working. If it is not, pivot: change one part of it, such as the customer, the problem or the channel, while keeping what you have learned.`,`Put a regular pivot-or-persevere meeting in the calendar, and bring the data.`],
[`Ask why five times`,`When something goes wrong, ask why five times to reach the root cause, then make a fix at each level that matches the size of the problem. Small problems get small fixes; repeated ones get more.`,`Take your last mistake at work and ask why five times. Fix the deepest cause you find.`]]}
];
