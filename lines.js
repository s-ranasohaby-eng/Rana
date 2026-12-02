// lines.js - everything Rana says. Edit freely; no code in here.
window.RanaLines = {
  hi: ['Hi!', 'Yo!', 'Hey you!', 'Oh hi.', 'Sup!'],
  grumpy: ['Ugh... what.', 'I was SLEEPING.', 'Five more minutes...', 'Rude.'],
  putDown: ['Put me down!', 'Hey!! Careful!', 'Whoa whoa whoa!'],
  wake: ['*yawn*', 'I was not sleeping. Resting my eyes.', 'Good nap. 10/10.'],
  greet: ['Hi! I live here now.', 'Rana online. Do not panic.'],
  slang: ["Gng we cooked fr", "Ts so tuff", "Aura 1000", "Unc behavior detected", "We're so back", "No cap",
    "Lowkey locked in", "It's giving main character", "Bro is cooked", "That's sus", "Sigma grindset activated",
    "Delulu is the solulu", "W rizz", "L take detected", "Ate and left no crumbs", "Slay (respectfully)",
    "This is peak fr", "Bet.", "Say less", "Fanum tax on your snacks", "Real ones know", "Touch grass? Maybe later",
    "Vibes: immaculate", "Brain rot loading...", "Not me procrastinating", "Cooking rn", "That's a lot of tabs open",
    "Rent free in my head", "Chat, is this real?", "Sheesh", "Respectfully, no", "Understood the assignment",
    "Aura check: passed", "Main quest: snacks", "Certified W day"],
  jokes: [
    ["Why don't scientists trust atoms?", "Because they make up everything."],
    ["Why did the laptop get cold?", "It left its Windows open."],
    ["What do you call a sleeping dinosaur?", "A dino-snore."],
    ["Why was the computer tired?", "It had too many tabs open."],
    ["What's a pixel's favorite music?", "Anything with good resolution."],
    ["Why did the scarecrow win an award?", "He was outstanding in his field."],
    ["How do you organize a space party?", "You planet."],
    ["Why can't you trust stairs?", "They're always up to something."],
    ["What do you call cheese that isn't yours?", "Nacho cheese."],
    ["Why did the coffee file a police report?", "It got mugged."],
    ["What did the ocean say to the beach?", "Nothing. It just waved."],
    ["Why do programmers prefer dark mode?", "Because light attracts bugs."]],
  badum: ['Ba dum tss', 'Ba dum tss.', '*ba dum tss*'],
  jokeAsk: ['Wanna hear a joke?', 'Joke time?'],
  mood: {
    sleepy: ['Need coffee. Immediately.', 'Brain: 12% loaded.', 'Is it nap time yet?', 'Morning is a scam.'],
    hungry: ['Lunch o\'clock...', 'I could eat a whole koshari.', 'Snack break? Please?', 'My stomach is buffering.'],
    hyped:  ['Energy: unlimited!', 'We are SO back.', 'Let\'s gooo!', 'Prime time. Locked in.'],
    tired:  ['Why are we still up?', 'Eyes: closing. Aura: low.', 'Bed is calling.', 'Sleep is undefeated.']
  },
  late: ["It's {time}. Why are we awake?", "{time}. Sleep is free, you know."],
  weekend: ['Weekend mode: ON.', 'No work, only vibes.', 'Weekend! Touch some grass.'],
  lunch: ['Lunch time!', 'Did you eat yet? Be honest.'],
  day: ['Hydrate. Yes, you.', 'Posture check!', 'Still here. Still cute.', 'You got this.']
};

// ---- Stage 3 additions ----
window.RanaLines.signs = ['WILL WORK FOR AURA', 'HONK IF YOU LIKE SNACKS', 'THIS SIGN IS LOAD BEARING', 'NEED COFFEE. SEND HELP.'];
window.RanaLines.knock = ['Coming! Coming!', 'Who is it?!', 'I was busy being cozy.', 'Okay okay, I am up.'];
window.RanaLines.fit = ['Fit check.', 'New fit, who dis?', 'Fit: upgraded.'];
window.RanaLines.askTimeout = ['...Okay, ignoring me. Rude.', 'Left on read. Classic.', 'No answer? Valid.'];
window.RanaLines.phone = ['Caught in 4K', 'Do not look at my screen time.', 'Just one more reel...'];
window.RanaLines.coffee = ['Sip.', 'Coffee: loading...', 'Ahh. Fuel.'];
window.RanaLines.typing = ['*typing furiously*', 'Writing my novel. It is 3 words.'];
window.RanaLines.pushupsDone = ['Five! Beast mode.', 'Five. I am built different.'];
window.RanaLines.danceStart = ['Dance break!', 'Vibe check!'];
// Yes/no questions: [reply, action]. Actions: nap, dance, pushups, jersey, coffee, sign, phone, typing, stretch, fit, none
window.RanaLines.questions = [
  { q: 'Water break?',                 yes: ['Hydration king.', 'stretch'],         no: ['Dehydrated queen it is.', 'none'] },
  { q: 'Pineapple on pizza?',          yes: ['Bold. Respect.', 'none'],             no: ['Correct. Law-abiding citizen.', 'none'] },
  { q: 'Nap time?',                    yes: ['Say no more.', 'nap'],                no: ['Fine. Grindset it is.', 'none'] },
  { q: 'Wanna see me dance?',          yes: ["Let's gooo!", 'dance'],               no: ['Your loss. My moves are elite.', 'none'] },
  { q: 'Push-ups challenge?',          yes: ["Counting. Don't blink.", 'pushups'],  no: ['Smart. Save your energy.', 'none'] },
  { q: 'Is it Friday yet?',            yes: ['LET US CELEBRATE!', 'dance'],         no: ['Tragic. Hang in there.', 'none'] },
  { q: 'Coffee?',                      yes: ['Fuel acquired.', 'coffee'],           no: ['Tea people are suspicious.', 'none'] },
  { q: 'Did you eat today?',           yes: ["Proud of you.", 'none'],              no: ['Go eat. Now. I will wait.', 'none'] },
  { q: 'Match tonight?',               yes: ['Jersey time!', 'jersey'],             no: ['Then I stay in my comfy fit.', 'none'] },
  { q: 'Am I cute?',                   yes: ['Facts.', 'none'],                     no: ['Wrong answer. Try again.', 'none'] },
  { q: 'Stretch break?',               yes: ['Pop those joints.', 'stretch'],       no: ['Posture check later then.', 'none'] },
  { q: 'Want me to hold a sign?',      yes: ['On it.', 'sign'],                     no: ['Fine. No sign.', 'none'] },
  { q: 'Scroll my phone with me?',     yes: ['Opening the vault of reels.', 'phone'], no: ['Touch grass it is.', 'none'] },
  { q: 'Are you procrastinating?',     yes: ['Same. Solidarity.', 'none'],          no: ['Liar. But respect.', 'none'] },
  { q: 'Am I your favorite buddy?',    yes: ['Obviously.', 'none'],                 no: ['Ouch. I am a pixel. I have feelings.', 'none'] },
  { q: 'Want me to type something?',   yes: ['Typing mode: on.', 'typing'],         no: ['Okay. Laptop stays shut.', 'none'] },
  { q: 'Fit check?',                   yes: ['Switching it up!', 'fit'],            no: ['Rude. This fit is perfect.', 'none'] },
  { q: 'Cats better than dogs?',       yes: ['Cats. Elite taste.', 'none'],         no: ['Dogs. Loyal legends.', 'none'] },
  { q: 'Should we take a break?',      yes: ['Break accepted.', 'stretch'],         no: ['Locked in then. Respect.', 'none'] },
  { q: 'Is sleep overrated?',          yes: ['Bold take. I disagree.', 'none'],     no: ['Finally, someone sensible.', 'nap'] }
];
// Which day gets which auto outfit (0=Sun ... 6=Sat). Edit freely.
window.RanaLines.autoDays = { galabeya: [5], suit: [1, 2] };

window.RanaLines.questions.push(
  { q: 'Snack time?',           yes: ['Feed me!', 'feed'],              no: ['Starving with dignity.', 'none'] },
  { q: 'Catch the coffee?',     yes: ['30 seconds. Go!', 'game'],       no: ['Chicken.', 'none'] });
window.RanaLines.eat = ['Mm.', 'Yum.', '10/10.', 'Mmmph.', 'Chef kiss.'];
window.RanaLines.full = ['I am stuffed.', 'No more. I will pop.', 'Full. Aura heavy.'];
window.RanaLines.feedAsk = ['Feed me!', 'Snacks?', 'Yes please!'];

// ---- the other 18 jokes (30 total) ----
window.RanaLines.jokes.push(
  ["What do you call a fake noodle?", "An impasta."], ["Why did the math book look sad?", "It had too many problems."],
  ["What do you call a bear with no teeth?", "A gummy bear."], ["Why don't eggs tell jokes?", "They'd crack each other up."],
  ["What did the router say to the modem?", "You complete my connection."], ["Why did the phone wear glasses?", "It lost its contacts."],
  ["What's brown and sticky?", "A stick."], ["Why did the golfer bring two pairs of pants?", "In case he got a hole in one."],
  ["How does a penguin build its house?", "Igloos it together."], ["Why did the bicycle fall over?", "It was two tired."],
  ["What do you call a lazy kangaroo?", "A pouch potato."], ["Why can't a nose be 12 inches long?", "Because then it'd be a foot."],
  ["What did one wall say to the other?", "Meet you at the corner."], ["Why did the tomato blush?", "It saw the salad dressing."],
  ["What do you call a dinosaur that crashes?", "Tyrannosaurus wrecks."], ["Why did the cookie go to the doctor?", "It felt crummy."],
  ["What's a pirate's favorite letter?", "You think R, but it's the C."], ["Why do ducks make great detectives?", "They always quack the case."]);
// ---- Egyptian Arabic lines (shown when 'local-language lines' is on) ----
window.RanaLines.ar = ['إيه يا عم، شغال ولا بتتفرج؟', 'قوم اشرب مية يا بطل', 'يلا بينا نركز شوية', 'أنا جعان... مين هيعزمني؟',
  'الشغل مش هيخلص لوحده يا رانا', 'ريّح شوية، مفيش حاجة هتطير', 'هو أنا بس اللي نعسان؟', 'كله تمام يا زعيم', 'ما تقلقش، هتعدي',
  'قهوة؟ أيوة طبعاً!', 'ولا يهمك يا باشا', 'الدنيا حلوة، خد نفس', 'أنا هنا لو احتجتني', 'عاش يا وحش!'];
window.RanaLines.breaks = { water: 'Water break! Did you drink some?', stretch: 'Stretch time. Roll those shoulders!', look: '20-20-20: look 20 feet away for 20 seconds.' };

// ---- Stage 5 lines: snow, weather, battery, and what she says about your apps ----
window.RanaLines.snow = ['Brr. Snow is a lot.', 'Is it snowing in here?', 'Cold toes. Warm heart.', 'Snowball fight? Not yet.', 'Winter arc: activated.', 'I love this. Do not tell anyone.'];
window.RanaLines.wx = { rainStart: ['Rain! Umbrella time.', 'It is raining. Stay cozy.'], hot: ["It's {t} degrees. I am melting.", 'Too hot. Pixels are sweating.'], cold: ["{t} degrees. Winter coat on.", 'Brr. Cold out there.'] };
window.RanaLines.batWarn = ['Battery below 20%. Find a charger!', 'Low battery. I can feel it.'];
window.RanaLines.batPanic = ['BATTERY 10%!! HELP!!', 'We are DYING. Plug in!!'];
window.RanaLines.batPlug = ['Power! I can breathe!', 'Charging. Life is good.'];
window.RanaLines.apps = {
  browser: ['So many tabs. So many.', 'Researching, or scrolling?'], spotify: ['Good taste. Turn it up.', 'Is this a vibe or a lifestyle?'],
  editing: ['Editing arc. Respect.', 'Cut, cut, export. Cinema.'], design: ['Design mode. Pixel perfect only.', 'Ooh, pretty colors.'],
  claude: ['Talking to the other Claude, huh.', 'AI buddy? I am the better buddy.'], chat: ['Texting? Say hi from me.', 'Reply to them! Do not leave them on read.'],
  meeting: ['Meeting time. Camera on, aura up.', 'Mute yourself. I believe in you.'], excel: ['Spreadsheets. Respect the grind.', 'Pivot table? Power move.'], code: ['Code mode. Bugs beware.', 'It works on my machine.'] };

window.RanaLines.questions.push(
  { needs: 'snow', q: 'Wanna build a snowman?', yes: ["Let's go!", 'snowman'], no: ['Spoilsport.', 'none'] },
  { needs: 'snow', q: 'Snowball fight?',        yes: ['Duck!', 'fight'],        no: ['Coward. Fine.', 'none'] },
  { needs: 'beach', q: 'Sandcastle?',           yes: ['Architect mode!', 'castle'], no: ['More sun for me.', 'none'] },
  { needs: 'beach', q: 'Swim with me?',         yes: ['Last one in is a crab!', 'swim'], no: ['Fine. I swim alone.', 'none'] });
window.RanaLines.snowmanNew = ['Meet Frosty.', 'A snowman is born!', 'He looks judgmental. I like him.'];
window.RanaLines.snowmanReact = ['That snowman is judging me.', 'Frosty has great posture.', 'Snowman friend: loyal and cold.'];
window.RanaLines.snowKick = ['Nothing personal.', 'Sorry, Frosty.', 'Timber!'];
window.RanaLines.snowHit = ['HIT!', 'Bullseye!', 'Gotcha!'];
window.RanaLines.plow = ['Watch it bro!'];
window.RanaLines.dressup = 'Looking sharp.';
