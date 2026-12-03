// Margin guides. Paths and situations point at cards by their exact title in cards.js.
const PATHS=[
{id:'calm',area:'life',title:'Calm under pressure',blurb:'Seven days of tools for staying steady when things get heavy.',steps:[
`Breathe out longer`,`Of things some are in our power, and others are not.`,`We suffer more often in imagination than in reality.`,`Take away thy opinion, and then there is taken away the complaint, “I have been harmed.” Take away the complaint, “I have been harmed,” and the harm is taken away.`,`Write the worry out`,`Do not disturb thyself by thinking of the whole of thy life. Let not thy thoughts at once embrace all the various troubles which thou mayest expect to befall thee…`,`Call nerves excitement`]},
{id:'habits',area:'life',title:'Build habits that last',blurb:'A week on how habits really form, and how to make one stick.',steps:[
`Habits take longer than 21 days`,`Decide the when and where`,`Stack a new habit on an old one`,`Beware of undertaking too much at the start. Be content with quite a little. Allow for accidents. Allow for human nature, especially your own.`,`Seize the very first possible opportunity to act on every resolution you make, and on every emotional prompting you may experience in the direction of the habits you aspire to gain.`,`Never suffer an exception to occur till the new habit is securely rooted in your life. Each lapse is like the letting fall of a ball of string which one is carefully winding up: a single slip undoes more than a great many turns will wind again.`,`You do not rise to the level of your goals. You fall to the level of your systems.`]},
{id:'think',area:'life',title:'Think more clearly',blurb:'Seven common thinking traps and how to step around them.',steps:[
`We look for proof we are right`,`Easy to recall is not the same as common`,`Ignore what you have already spent`,`Everything takes longer than planned`,`Ask "and then what?"`,`Invert the problem`,`The first principle is that you must not fool yourself, and you are the easiest person to fool.`]},
{id:'learn',area:'life',title:'Learn faster, remember more',blurb:'Evidence-based ways to make what you learn actually stick.',steps:[
`Test yourself instead of rereading`,`Spread learning out`,`Mix up your practice`,`Keep asking why`,`Learn it as if you will teach it`,`Hard can be good`,`Learning without thought is labour lost; thought without learning is perilous.`]},
{id:'people',area:'life',title:'Better relationships',blurb:'Small, practical shifts in how you see and treat other people.',steps:[
`Judge the situation before the person`,`They liked you more than you think`,`Turn toward small bids`,`Five positives for each negative`,`Thank-you notes matter more than you think`,`Summarise before you reply`,`The only reward of virtue is virtue; the only way to have a friend is to be one.`]},
{id:'focus',area:'life',title:'Own your time and focus',blurb:'A week to reclaim attention and spend your hours on purpose.',steps:[
`Nothing, Lucilius, is ours, except time.`,`Switching tasks leaves residue`,`Protect deep work`,`Urgent is not the same as important`,`Check email in batches`,`Do the hardest task first`,`The chief beauty about the constant supply of time is that you cannot waste it in advance.`]},
{id:'stories',area:'life',title:'Wisdom in stories',blurb:'Seven old stories that have taught people for centuries, one a day.',steps:[
`The farmer who said "maybe"`,`Empty your cup`,`The muddy road`,`Pulling the shoots`,`The talents`,`The stonecutter`,`The old man who moved mountains`]},
{id:'manager',area:'business',title:'Your first weeks as a manager',blurb:'Ten days of the essentials for leading people well from the start.',steps:[
`Win early, but learn first`,`A manager's output is the team's output`,`The one-to-one belongs to them`,`Match your style to the person`,`Do not take the monkey`,`Say what you want and why`,`Give feedback in three parts`,`Make it safe to speak up`,`Small wins drive motivation`,`Own everything in your world`]},
{id:'negotiate',area:'business',title:'Negotiate with confidence',blurb:'A week of proven negotiation moves you can use straight away.',steps:[
`Know your walk-away option`,`Interests, not positions`,`The first number sets the frame`,`Use a precise number`,`Ask how, not why`,`Name the emotion, not the problem`,`Separate the people from the problem`]},
{id:'meetings',area:'business',title:'Run meetings people value',blurb:'Five days to shorter, sharper, more useful meetings.',steps:[
`Write a memo, not a slide deck`,`Collect estimates before discussing`,`Bikeshedding`,`End every meeting with owners and dates`,`Send the recap`]},
{id:'feedback',area:'business',title:'Give and receive feedback',blurb:'Six days to make feedback a strength instead of a dread.',steps:[
`Give feedback in three parts`,`Care personally, challenge directly`,`Give specific praise`,`Praise in public, correct in private`,`Ask for one example`,`Ask for advice on the future`]},
{id:'sell',area:'business',title:'Sell without being pushy',blurb:'A week of selling by understanding, not pressure.',steps:[
`Ask about their life, not your idea`,`Ask questions that uncover need`,`Sell the outcome, not the feature`,`Make ideas stick`,`Show that others chose it`,`Feel, felt, found`,`Ask for the referral at the high point`]},
{id:'startup',area:'business',title:'Start something of your own',blurb:'Seven days of the hardest-won lessons for new businesses.',steps:[
`Make something people want`,`Ask about their life, not your idea`,`Launch the smallest test`,`Build, measure, learn`,`Do things that do not scale`,`Profit is not cash`,`Are you default alive?`]},
{id:'strategy',area:'business',title:'Think like a strategist',blurb:'Seven days on making real strategic choices, not wish lists.',steps:[
`Good strategy has a kernel`,`Strategy is choosing what not to do`,`What job is the customer hiring it for?`,`Disruption starts at the bottom`,`Imagine it already failed`,`Do not judge decisions by results`,`One-way and two-way doors`]}
];

const SITUATIONS=[
{id:'overwhelmed',area:'life',label:"I'm overwhelmed",intro:'Shrink the problem, then take one step.',cards:[`Do not disturb thyself by thinking of the whole of thy life. Let not thy thoughts at once embrace all the various troubles which thou mayest expect to befall thee…`,`Get it out of your head`,`Urgent is not the same as important`,`Breathe out longer`,`Almost everything will work again if you unplug it for a few minutes, including you.`,`The cook who never sharpened his knife`]},
{id:'anxious',area:'life',label:"I'm anxious about something coming up",intro:'Most of what we dread is worse in imagination.',cards:[`We suffer more often in imagination than in reality.`,`He who fears he shall suffer, already suffers what he fears.`,`Call nerves excitement`,`Your nerves are less visible than you think`,`Of things some are in our power, and others are not.`,`The farmer who said "maybe"`]},
{id:'focus',area:'life',label:"I can't focus",intro:'Clear the decks for one thing.',cards:[`Put the phone in another room`,`Switching tasks leaves residue`,`Work in short sprints`,`Walk to think`,`Nature restores attention`]},
{id:'procrastinating',area:'life',label:"I keep putting something off",intro:'Make starting smaller than the resistance.',cards:[`Do the hardest task first`,`If it takes two minutes, do it now`,`The journey of a thousand li commenced with a single step.`,`Decide the when and where`,`The best way out is always through.`,`The old man who moved mountains`]},
{id:'decision',area:'life',label:"I'm stuck on a decision",intro:'Step back, widen the view, then choose.',cards:[`Minimise regret`,`10 minutes, 10 months, 10 years`,`One-way and two-way doors`,`Ignore what you have already spent`,`Hell yeah or no`,`Buridan's donkey`]},
{id:'upset',area:'life',label:'Someone upset me',intro:'Separate what happened from the story about it.',cards:[`Take away thy opinion, and then there is taken away the complaint, “I have been harmed.” Take away the complaint, “I have been harmed,” and the harm is taken away.`,`Hanlon's razor`,`Judge the situation before the person`,`The best way of avenging thyself is not to become like the wrong-doer.`,`Draft the angry email with no recipient`,`The muddy road`]},
{id:'fraud',area:'life',label:'I feel like a fraud',intro:'The feeling is common and says little about your ability.',cards:[`Feeling like a fraud is common`,`Fewer people notice you than you think`,`They liked you more than you think`,`Abilities can grow`,`Probably he who never made a mistake never made a discovery.`]},
{id:'hardtalk',area:'business',label:'A difficult conversation',intro:'Make it safe, then be clear.',cards:[`Make it safe before you make your point`,`Name the emotion, not the problem`,`Speak about yourself, not them`,`Summarise before you reply`,`Steelman before you disagree`]},
{id:'givefb',area:'business',label:'I need to give critical feedback',intro:'Specific, private and about behaviour, not character.',cards:[`Give feedback in three parts`,`Care personally, challenge directly`,`Praise in public, correct in private`,`Five positives for each negative`,`Speak about yourself, not them`,`The speck and the plank`]},
{id:'criticised',area:'business',label:'I was criticised',intro:'Get curious before you get defensive.',cards:[`Ask for one example`,`Ask for advice on the future`,`Bad weighs more than good`,`It is impossible for a man to begin to learn that which he thinks that he knows.`,`Take away thy opinion, and then there is taken away the complaint, “I have been harmed.” Take away the complaint, “I have been harmed,” and the harm is taken away.`]},
{id:'negotiation',area:'business',label:'A negotiation',intro:'Prepare your alternatives and listen for interests.',cards:[`Know your walk-away option`,`Interests, not positions`,`The first number sets the frame`,`Use a precise number`,`Repeat the last few words`,`The North Wind and the Sun`]},
{id:'pitch',area:'business',label:'A presentation or pitch',intro:'Lead with the point, tell a story, ask clearly.',cards:[`Put the bottom line up front`,`Make ideas stick`,`Speak in threes`,`Attention, need, satisfaction, visualise, act`,`Call nerves excitement`]},
{id:'newteam',area:'business',label:"I'm leading a new team",intro:'Listen first, win early, build trust.',cards:[`Win early, but learn first`,`The one-to-one belongs to them`,`Make it safe to speak up`,`Ask more, tell less`,`Match your style to the person`,`The three bricklayers`]},
{id:'disagree',area:'business',label:'A disagreement in a meeting',intro:'Understand fully, then disagree well.',cards:[`Steelman before you disagree`,`Ask "what am I missing?"`,`I made it a rule to forbear all direct contradiction to the sentiments of others, and all positive assertion of my own.`,`Disagree and commit`,`Handle interruptions calmly`,`The blind men and the elephant`]},
{id:'notime',area:'business',label:'Too many meetings, no time',intro:'Protect the time that produces results.',cards:[`Makers need long blocks`,`Protect deep work`,`Use the positive no`,`Hell yeah or no`,`Check email in batches`,`Too busy to sharpen the saw`]},
{id:'mistake',area:'business',label:'I made a mistake at work',intro:'Own it, fix it, learn from it.',cards:[`An apology that works`,`Own everything in your world`,`Review failures without blame`,`A small blunder can make you likeable`,`Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.`,`Is that so?`]},
{id:'idea',area:'business',label:'I want to test a business idea',intro:'Learn cheaply before you build.',cards:[`Ask about their life, not your idea`,`Launch the smallest test`,`Make something people want`,`Imagine it already failed`,`Do things that do not scale`,`Acres of diamonds`]}
];

const PROMPTS=[
`What did I learn today, and where could I use it?`,
`Where did I react today, when I could have responded?`,
`What is one thing I am grateful for from today, and why?`,
`What drained my energy today, and what gave me energy?`,
`What would I do differently if I could replay today?`,
`Which conversation went well today, and what made it work?`,
`What am I avoiding, and what is the smallest step toward it?`,
`What did I do today that my future self will thank me for?`,
`Whose day did I make better, and whose could I tomorrow?`,
`What worry took up space today? Is it in my control?`,
`What is one assumption I made today that might be wrong?`,
`What did I say yes to today that I should have said no to?`,
`What small win can I celebrate today?`,
`What is the most important thing to do tomorrow?`,
`What did someone teach me today, knowingly or not?`,
`Where did I hold back today, and why?`,
`What would the best version of me have done differently today?`,
`What feedback did I get today, said or unsaid?`,
`What habit am I building, and did I show up for it today?`,
`What surprised me today?`,
`If today were a chapter, what would its title be?`,
`What did I spend time on that did not matter?`,
`What am I proud of from this week so far?`,
`Who do I need to thank, and for what?`,
`What problem is my team or business facing that nobody is saying out loud?`,
`What decision am I delaying, and what is the cost of waiting?`,
`What did a customer, colleague or friend need from me today?`,
`What would make tomorrow a great day?`,
`What idea from Margin did I actually use today?`,
`What do I want to remember about today a year from now?`
];
