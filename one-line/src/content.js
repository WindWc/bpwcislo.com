/* ─────────────────────────────────────────────────────────────────────────────
   Everything on the site comes from this file.
   New project, new weekly build, new post, new answer: add one entry, run the build.
   `draw` names a picture in drawings.js. `skin` is [ground, ink, line, second colour].
   In a story, [[double brackets]] pick a phrase out in the second colour.
   Pictures: { lay, shots: [[file, what it shows, where to look, how close]] }
     lay is full (edge to edge), left or right (beside the words), or pair. num is one giant number the line writes by hand.
   ok: false means "real, but waiting for somebody's yes". It shows a stamp here and
   the build leaves it out of the public site.
   ───────────────────────────────────────────────────────────────────────────── */
(function (root) {
  const SITE = {
    name: 'Brian Wcislo',
    url: 'https://bpwcislo.com',
    linkedin: 'https://www.linkedin.com/in/brianwcislo/',
    studio: 'https://fieldformfunction.com',
    title: 'Brian Wcislo | Websites, brands and custom software',
    description: 'Brian Wcislo is an independent designer in Costa Rica who makes websites, apps, brands, interactive experiences and custom software.',
    hero: {
      title: 'It all starts with a line.',
      lede: 'I’m Brian Wcislo. I make websites, apps and custom software for people who are very good at what they do and ready to look like it.',
      hint: 'This one’s mine. Go on, give it a pluck.',
      night: 'It’s the middle of the night up here. I’m asleep. The line never is.'
    }
  };

  const SERVICES = [
    { draw: 'window', name: 'Websites that strike a chord', text: 'Designed and coded from scratch, no template. Fast, findable, and hard to close.', link: 'global-infracom' },
    { draw: 'star', name: 'Brands with something hiding in them', text: 'A mark, a voice, and a written set of rules, so it still looks right when I’m not in the room.', link: 'global-infracom' },
    { draw: 'wave', name: 'Things that answer back', text: 'Kiosks, games, training, instruments. You touch it, it touches back, you remember it.', link: 'mack-truck-builder' },
    { draw: 'phone', name: 'Software that carries the load', text: 'For the day the business outgrows the spreadsheet it started on. The big builds happen at my studio, Field. Form. Function.', link: 'ams-facilities-platform' }
  ];

  const WORK = [
    {
      id: 'ams-facilities-platform', draw: 'tangle', then: 'owl', side: true, long: true, skin: ['#f4b52e', '#1f1503', '#1f1503', '#0a3d91'],
      name: 'AMS facilities maintenance platform', kind: 'Software that carries the load', home: true,
      line: '39 tabs walk into one app.',
      tease: 'All Maintenance Solutions ran on a spreadsheet the size of a small country. So I designed one place for all of it. The owl approved.',
      pageTitle: 'Custom software for facilities maintenance', titleTag: 'Custom dispatch software for facilities maintenance: AMS',
      answer: 'The AMS facilities maintenance platform is custom dispatch and work order software that Brian Wcislo designed for All Maintenance Solutions, a national facilities maintenance company. It was built to take over from a 39-tab spreadsheet, with 22,000+ past jobs migrated and 7,000+ service sites and 3,000+ vendors in one system.',
      facts: [['39 to 1', 'spreadsheet tabs to one platform'], ['172 to 17', 'improvised statuses, tamed'], ['22,000+', 'past jobs migrated']],
      glance: [['Client', 'All Maintenance Solutions (AMS)'], ['Industry', 'Facilities maintenance, nationwide'], ['Who uses it', 'Account managers, vendors, clients'], ['My part', 'Design, UX, project management'], ['Engineering', 'Field. Form. Function.'], ['Built with', 'React, TypeScript, Supabase']],
      early: 'joann-hours',
      feat: ['4 hours to 1 minute', 'JoAnn’s weekly report, before and after'],
      lead: { lay: 'mock' },
      story: [
        ['Good morning, here’s your day', 'The first screen says what needs a person right now, and [[whose move it is]]. No hunting, no color codes, no asking around.', { lay: 'full', shots: [['ams-office', 'Someone working through the morning’s jobs on a laptop, with a hard hat on the shelf behind', '58% 55%', 1.15]] }],
        ['It worked because good people remembered everything', 'This is the crew that gets the call when a restaurant’s walk-in dies at 6am. The whole business lived in a spreadsheet and a shared folder, and it ran on [[people carrying the rules in their heads]]. They were ready for a system that could carry them instead.', { lay: 'right', shots: [['ams-roof', 'A technician in a hard hat checks a job on a phone beside an open rooftop unit', '62% 40%', 1.1]] }],
        ['So I moved into the spreadsheet', 'Every tab, column and color code was mapped before a line of code was written. Then the team pushed on a [[clickable prototype]] with made-up jobs, screen by screen, until it fit the way they already worked.', { lay: 'full', shots: [['ams-dashboard', 'The dispatch dashboard, with sample data: open jobs, priorities and photos waiting for review', '52% 12%', 1.35]] }],
        ['What it does all day', 'Account managers work [[one live queue]]. A technician opens a link on a phone and the job is just there, with no account to create. A vendor’s price becomes a good, better, best proposal the client approves in one click. And nothing gets billed until the photo, the cost and the price are in.', { lay: 'pair', shots: [['ams-door', 'A technician at a service door at night, reading the job on a phone beside a lockbox', '50% 45%', 1.25], ['ams-vendor', 'The job link on three phones, with sample data. No login needed', '50% 40%', 1.12]] }],
        ['The honest bit', 'If an off-the-shelf tool already fits how you work, buy it. It will cost you less. [[This is for when nothing fits.]]', { lay: 'left', shots: [['ams-night', 'The same dashboard in dark mode, on a desk late at night', '58% 50%', 1.2]] }]
      ],
      quotes: ['joann-more', 'scott']
    },
    {
      id: 'global-infracom', draw: 'gi', side: 'left', skin: ['#0b1b33', '#f3efe5', '#f4c468', '#f4c468'],
      name: 'Global Infracom', kind: 'Logo, brand, website', home: true, week: 1, note: 196,   // the G below middle C, because of course
      line: 'There was a G hiding in there.',
      tease: 'A logo found inside a very old piece of geometry, and the website that grew out of it. Five days, start to finish.',
      pageTitle: 'Logo and website for an infrastructure company',
      answer: 'Brian Wcislo designed the logo, brand system and website for Global Infracom, a mission-critical infrastructure company, in five days. The mark is a G and an I found inside Metatron’s Cube, a figure of thirteen points joined by seventy-eight lines.',
      facts: [['5 days', 'brand and live website'], ['78 lines', 'and one hidden letter'], ['2.2 MB to 361 KB', 'first load, after a speed pass']],
      glance: [['Client', 'Global Infracom'], ['Industry', 'Mission-critical infrastructure'], ['My part', 'Design, words and code'], ['Made', 'Logo, brand rules, website, four logo animations'], ['Live at', 'globalinfracom.com']],
      lead: { lay: 'mark' },
      story: [
        ['The work was miles ahead of the brand', 'My cousin Rob finds the land, power, fiber and permits that hard infrastructure needs before anyone can build it. Twenty-five years of that, and the company looked like it [[started on Tuesday]].'],
        ['Drawn? More like discovered', 'Take thirteen points and join every one to every other. That’s [[Metatron’s Cube]], an old figure that likes to keep secrets. Open one edge and it becomes a G. The still point in the middle is the I. I’d love to say I invented it.', { lay: 'cube' }],
        ['One mark, four ways to wear it', 'Stacked, sideways, split down the middle, or just the name. The rules are written down, so it still looks right [[when I’m not in the room]].', { lay: 'right', shots: [['gi-lockups', 'The Global Infracom logo in four layouts, gold on navy and gold on cream', '50% 50%', 1, 'whole']] }],
        ['A website that makes one argument', 'Nine sections, one idea: [[five things have to land on the same piece of ground]], and this is the company that lands them. We had one rule, which was to say nothing the work can’t back up.', { lay: 'pair', shots: [['gi-phone-playbook', 'The ten step playbook on a phone, one step open', '50% 20%', 1.05], ['gi-problem', 'Five things have to be true before anything gets built: land, power, connectivity, permitting, execution', '20% 60%', 1.1]] }],
        ['The front door', 'It opens on a night shift, a crane and a very large golf ball. You know they do [[real work in real places]] before you’ve read a word.', { lay: 'full', shots: [['gi-radome', 'The Global Infracom home page: a crane lowers a white radome into place at night, under the words From gravel lot to mission-critical', '17% 40%', 1.02]] }],
        ['Bare field, meet ground station', 'Their site has the before and after on one slider. [[Your thumb does the selling]], which beats any paragraph I could have written about it.', { lay: 'pair', shots: [['gi-reveal', 'A slider on the site: a bare field on the left, a finished ground station on the right', '56% 50%', 1.02], ['gi-array', 'A finished site from the air: rows of white radomes in a clearing in the woods', '48% 40%', 1.05]] }],
        ['No headshots on a gray wall', 'The partners got engraved instead, [[like the people on money]]. This is Humberto Fernandini. Rob is right below, saying nice things.', { lay: 'right', shots: [['humberto', 'Humberto Fernandini, partner at Global Infracom, drawn as an engraving', '52% 40%', 1]] }]
      ],
      quotes: ['rob']
    },
    {
      id: 'gmac', draw: 'cup', skin: ['#1d472b', '#f3f6df', '#c6de62', '#ffb98a'],
      name: 'GMAC', kind: 'Training platform', home: true,
      line: 'Training people finish on purpose.',
      tease: 'Binders and slides became small lessons, 3D tools and quizzes. Knowledge scores went from 50% to 96%.',
      pageTitle: 'Gamified training platform for frontline teams',
      answer: 'GMAC is a tablet-first training platform for frontline teams, with short lessons, interactive 3D tools and gamified quizzes. Brian Wcislo led it as project manager with Pixouls and Creative Like. Knowledge scores rose from 50% to 96% across 580+ stores.',
      facts: [['50% to 96%', 'knowledge scores'], ['99%', 'manager approval'], ['23,400+', 'modules completed']],
      glance: [['Who it’s for', 'Frontline teams and their managers'], ['My part', 'Project management'], ['Design and code', 'Pixouls'], ['Brand', 'Creative Like'], ['Reach', '580+ stores, 300,000+ videos watched']],
      lead: { lay: 'full', shots: [['gmac-platform', 'Hands holding a tablet with the training platform open, beside the same lessons on a desktop and a phone', '38% 50%', 1.05]] },
      story: [
        ['Nobody has ever loved a binder', 'Preventive maintenance, troubleshooting and parts identification are not natural page-turners. So we [[stopped making pages]].', { lay: 'right', shots: [['gmac-tap', 'Close up of hands on a cold brew tap', '14% 50%', 1.05]] }],
        ['Small, touchable, worth finishing', 'Lessons you can finish standing up. Parts you can spin around. Quizzes with [[a little swagger]]. And dashboards that show a manager how one person, one store or a whole region is doing.', { lay: 'full', shots: [['gmac-steps', 'Illustration: engage, train, support, retain, upskill', '50% 50%', 1]] }],
        ['It stuck', '95% of trainees said they felt more supported. That’s [[the number I like best]], because nobody had to make it a game to get it.', { lay: 'num', num: ['95%', 'of trainees felt more supported'] }]
      ],
      quotes: ['jen', 'matt', 'dillan']
    },
    {
      id: 'mack-truck-builder', draw: 'truck', side: true, skin: ['#c9211a', '#fff4e6', '#fff4e6', '#ffd84a'],
      name: 'Mack Truck Builder', kind: 'Museum kiosk', home: true,
      line: 'Physics, disguised as a truck.',
      tease: 'A museum kiosk where kids engineer a Mack truck, then drive what they built. 10,000+ of them have.',
      pageTitle: 'Interactive museum kiosk that teaches engineering',
      answer: 'The Mack Truck Builder is an interactive kiosk made for the Da Vinci Science Center in Allentown, Pennsylvania. Visitors configure a truck, then drive it in a game where better engineering earns more road. Brian Wcislo’s agency, 4O1! Creative, made it.',
      facts: [['10,000+', 'kids behind the wheel'], ['60+', 'trucks you can build'], ['5', 'steps from bare frame to leaderboard']],
      glance: [['Where', 'Da Vinci Science Center, Allentown, PA'], ['Made by', '4O1! Creative, my agency at the time'], ['Kind', 'Touch-screen kiosk and driving game'], ['Teaches', 'Fuel economy, by stealth']],
      lead: { lay: 'full', shots: [['mack-kiosk', 'The graphics step: a garbage truck being painted with a rocket, an astronaut and butterflies', '48% 52%', 1.08]] },
      story: [
        ['The best engineered truck simply goes further', 'Axles, wheelbase, engine, tires, paint. Every choice feeds the score, so the kid who thought about it [[gets more road]]. That isn’t a metaphor. That’s the mechanic.', { lay: 'right', shots: [['mack-axles', 'A bare white truck in the workshop, waiting for its axles', '55% 60%', 1.12]] }],
        ['Tap for speed, pay in fuel', 'In the driving game each tap costs points. Kids feel the trade between power and economy [[long before anyone says aerodynamics]].', { lay: 'full', shots: [['mack-game', 'The driving game at night, with a fuel efficiency dial', '52% 62%', 1.12]] }],
        ['Home turf', 'It lives in Allentown, a city that has built Mack trucks since 1905. [[No pressure.]]', { lay: 'pair', shots: [['mack-leader', 'The fuel efficiency leaderboard', '50% 50%', 1.05], ['mack-home', 'The start screen: Built like a Mack truck', '50% 30%', 1.05]] }]
      ],
      quotes: []
    },
    {
      id: 'sobo', draw: 'boomerang', skin: ['#cdbcff', '#1c1140', '#4b1fd1', '#0b5238'],
      name: 'SoBo', kind: 'Consumer app', home: true,
      line: 'Lend it. It comes back.',
      tease: 'An app that asks for your drill back so you don’t have to. On the App Store and Google Play.',
      pageTitle: 'A lending app that keeps friendships intact',
      answer: 'SoBo is a mobile app for lending things to friends and getting them back. It tracks every loan and sends the reminders for you, so nobody has to have the awkward conversation. Brian Wcislo wrote the copy and ran the project, with Pixouls and Creative Like.',
      facts: [['$450', 'the trailer hitch that started it'], ['5', 'loan statuses, zero grudges'], ['2', 'stores: Apple’s and Google’s']],
      glance: [['Where', 'App Store and Google Play'], ['My part', 'Copy and project management'], ['Design and code', 'Pixouls'], ['Brand', 'Creative Like'], ['Built with', 'React Native, Supabase']],
      lead: { lay: 'full', shots: [['sobo-line', 'The something borrowed logo circled by one loose string that runs between two pointing hands', '50% 50%', 1]] },
      story: [
        ['It began with a trailer hitch', 'A $450 one, lent to a friend and quietly forgotten. Too awkward to bring up, too expensive to forget. [[Most good products start as a grudge.]]', { lay: 'right', shots: [['sobo-hand', 'SoBo open on a phone: a hand with a string tied round one finger', '22% 50%', 1.05]] }],
        ['The app does the asking', 'Every loan gets its own thread, a clear status and friendly nudges that sound [[like a mate and not a debt collector]]. You stay generous. It stays organized.', { lay: 'full', shots: [['sobo-peek', 'Don’t lend it. SoBo it. Four screens from the app', '50% 58%', 1]] }],
        ['Every loan brings a guest', 'To lend something, you invite someone. The app spreads [[the way good drills do]].', { lay: 'left', shots: [['sobo-marks', 'The SoBo logo in green and cream', '50% 50%', 1.1]] }]
      ],
      quotes: []
    },
    {
      id: 'ars-flows', draw: 'wrench', side: 'left', skin: ['#1a3bc8', '#f2f5ff', '#9fe3ff', '#ffc27a'],
      name: 'ARS Flows', kind: 'Equipment refurbishment software', home: true,
      line: 'Every machine deserves a second shot.',
      tease: 'One of the world’s leading retailers sends in some of its most expensive machines. They go back to work. This app runs everything in between.',
      pageTitle: 'Custom equipment refurbishment software',
      answer: 'ARS Flows is custom equipment refurbishment software that runs an entire line of business for Associated Restaurant Services. It follows every commercial espresso machine and coffee brewer from intake through rebuild, testing, packing and shipping, with its parts, photos and purchase order attached. Brian Wcislo designed, built and managed it, and had it working in nine weeks.',
      facts: [['9 weeks', 'to a working system'], ['19', 'guided steps across two kinds of machine'], ['3', 'views: the shop, the office, the client']],
      glance: [['Client', 'Associated Restaurant Services'], ['Industry', 'Commercial equipment refurbishment'], ['What it runs', 'Intake, rebuild, testing, packing, shipping'], ['What it tracks', 'Machines, parts, photos, purchase orders'], ['Who uses it', 'The shop, the office, the client'], ['My part', 'Design, development, project management'], ['Built with', 'React, TypeScript, Supabase']],
      lead: { lay: 'full', shots: [['ars-bench', 'A tablet on a workbench showing machines and their status', '56% 60%', 1.08]] },
      story: [
        ['Not a repair. A line of business.', 'A machine comes in tired. It gets stripped, rebuilt, tested, packed and sent back out to a store. For ARS this was [[a brand new line of business]], and it needed somewhere to live.', { lay: 'right', shots: [['ars-warehouse', 'Warehouse racks full of wrapped machines waiting their turn', '30% 50%', 1.1]] }],
        ['Every machine has a file', 'Where it is. What’s been done. Which parts went in, by number. What it looked like on the way in, and on the way out. [[Nobody has to remember any of it.]]'],
        ['The app knows what comes next', 'Each step asks for one thing at a time, on a tablet, at the bench. An espresso machine gets its steam wand, flow meter and shots checked [[before it goes in a box]].', { lay: 'full', shots: [['ars-person', 'A technician holding the tablet in a warehouse', '58% 60%', 1.08]] }],
        ['The shop, the office, the client', 'The shop sees the next step. The office sees which store is waiting, and for what. The client can look up its own machines [[without calling anyone]].'],
        ['Then we mapped the next one on paper', 'The second phase began with [[one real job, traced end to end]] before any code. There’s a post about that.'],
        ['If this sounds like your back room', 'If you refurbish, rebuild or remanufacture anything worth saving, and the tracking lives in [[a spreadsheet and somebody’s memory]], this is my kind of project.']
      ],
      quotes: ['ryan', 'phil']
    }
  ];

  // Things I made because I wanted to. `play` opens in place.
  const TOYS = [
    { id: 'moonplay', draw: 'palm', skin: ['#1d1a55', '#f5efff', '#ffd98a', '#ffd98a'], name: 'Moonplay', kind: 'A night instrument', line: 'You can’t play a wrong note.', tease: 'Guitar, handpan, piano, flute and kalimba under a jungle moon. Drag to strum. Tap the moon to breathe.', play: 'toys/moonplay.html',
      answer: 'Moonplay is a small musical instrument for your phone, designed by Brian Wcislo. Five instruments, all tuned so that anything you play sounds right.' },
    { id: 'orbiter-7', draw: 'rocket', skin: ['#ff6b35', '#2a0a02', '#2a0a02', '#2a0a02'], name: 'Orbiter-7 safety card', kind: 'A very serious joke', line: 'In case of launch, stay seated.', tease: 'My son fell in love with an airplane safety card. So I made him one for a rocket.', play: 'toys/orbiter-7.html',
      answer: 'The Orbiter-7 safety card is an airline-style safety card for a rocket, in English and Spanish, that Brian Wcislo made for his son. It is the first in a series. The procedures are real where real ones exist. You can play with it here now, and printed cards are planned.',
      story: [
        ['How it got here', 'An airplane safety card came home with me. Officially, that was an accident. Unofficially, I have a son. Either way, he fell in love with it. The card, not the airplane.'],
        ['So I made him an original', 'Same straight face, much better trip. You lie on your back, your suit puffs up, and everything floats. The procedures are real where real ones exist, because kids check. There’s even a picture for doing nothing, which turns out to be exactly right.'],
        ['Next stop, paper', 'I want to print it for real, with proper folds, so it can live in a seat pocket like it was born there. It’s the first in a series, with more to come. You’ll be able to order them for your kids soon. Until then, please remain seated.']
      ] }
  ];
  const BENCH = [
    { draw: 'pane', name: 'Ventana', text: 'A window that knows what time it is. The real sun, moon and stars over the mountain, this minute.' },
    { draw: 'guitar', name: 'Downbeat', text: 'Paste a song with chords, then play along. Made because I needed it.' },
    { draw: 'cat', name: 'Zombie Cats', text: 'A tiny stitched-up cat mends a broken world, one machine at a time.' }
  ];

  const POSTS = [
    { id: 'build-the-blueprint', draw: 'words', skin: ['#f1efe9', '#16130f', '#e5391f', '#c72b12'], date: '2026-04-13', status: 'live', mins: 7,
      name: 'Build the blueprint, then build the thing',
      tease: 'Four documents. Zero production code. That’s not slow, it’s solid.',
      body: [
        'I just started developing Phase 2 of a custom workflow application, and I’m genuinely excited about this one. It’s for a facilities management company that serves a major national brand.',
        'In Phase 1, we built the complete lifecycle for one line of business: Refurbishment. Now that it’s humming along, we’re expanding into Facilities Maintenance & Management. These lines of business are extremely unique. Other than some shared infrastructure, this is almost a full new build.',
        'But before I write a single line of production code, here’s what already exists:',
        'A <strong>development scope document</strong> that maps a 6-phase job lifecycle: from the moment a work request arrives to the moment the invoice gets paid. Every phase has defined statuses, required fields, and clear handoff points between team members.',
        'A <strong>full data model specification</strong>: 13 database tables, 6 enum types, 14 foreign key relationships, row-level security policies, all derived from tracing a single real job through the client’s actual workflow. Not hypothetical. Not "best practice." Real.',
        'An <strong>interactive swim lane diagram</strong> showing every actor, every decision point, every handoff across the entire process. The owner, the admin team, the field crew, the client stakeholders, each one mapped to what they do, when, and what triggers the next step.',
        'A <strong>screen-by-screen blueprint</strong> covering 16 screens across a 3-month build, with wireframes, data connections, role-based access rules, and the specific fields each view needs to display.',
        'Four documents. Zero production code.',
        'That’s the point.',
        '= Receipt, Proposal, Approval, Pre-construction, Execution, Finalization',
        '## Why the Blueprint Comes First',
        '25+ years. 10 startups. Some of them taught me everything I needed to know about what happens when you build before you think. Those lessons became the foundation for how I work today.',
        'Here’s what I know for sure: the projects that thrive aren’t the ones with the best developers. They’re the ones where the thinking happened before the typing.',
        'When the blueprint is clear, development flows. Teams know what they’re building, why, and in what order. Questions get answered in a planning doc, not in a code editor at 2am. Scope stays honest because the boundaries were drawn intentionally, not discovered mid-sprint.',
        'That clarity? It’s the difference between a three-month build and a nine-month odyssey.',
        '## What the Process Actually Looks Like',
        'I sit with the client and trace real jobs through their actual process. Not the idealized version. The living, breathing one: five systems holding pieces of the same truth, proposals threading through inboxes, a billing team that’s built impressive workarounds to keep everything moving.',
        'That complexity isn’t a problem. It’s the raw material. And honestly? It’s where I come alive.',
        'Then I map that process completely. Every actor. Every decision. Every status change. Every piece of data that needs to exist for the next step to happen.',
        'From that map, I build the data model. Not from a template. From the workflow itself. Every table, every relationship, every enum value comes from something real. If a field exists in the schema, it’s because a human being needs it at a specific moment in their day.',
        'Then I design the screens. Each one tied to a specific phase of the workflow, built for the specific role that uses it. The owner sees pricing. The field crew sees instructions and photo capture. The client sees status and documentation. Nobody sees more than they need.',
        'And only then, after the scope is locked, the data model is solid, the screens are mapped, and the timeline is realistic, do I start building.',
        '## This Is Where AI Changes the Game',
        'I use AI as a thinking partner throughout this entire process. Not to generate code. To generate clarity.',
        'I describe a client’s workflow in plain language and collaborate with AI to produce a data model that accounts for edge cases I might miss on my own. I map a 12-step process across 4 actors and get it reflected back as an interactive diagram the client can actually review and understand. Not a static PDF buried in a drive. A living document.',
        'The planning artifacts for this project? Interactive swim lane diagrams. Color-coded status flows. Wireframes with real data. A database schema with annotations explaining why every field exists. Beautiful, detailed, and functional.',
        'A few years ago, this level of documentation would’ve taken weeks and cost thousands in billable consulting hours. Now I produce it in days, not because the thinking is faster, but because the translation from thinking to documentation is wildly more efficient.',
        'AI doesn’t replace 25 years of knowing which questions to ask. It amplifies the output once I know the answers.',
        '## The Real Leverage',
        'Here’s what most people get wrong about AI and building:',
        'They use AI to write code faster. That’s useful, sure. But speed without direction just gets you to the wrong place quicker.',
        'The real leverage is in the planning. Using AI to think through architecture, map edge cases, stress-test assumptions, and produce documentation so clear that development becomes almost mechanical. By the time I’m coding, there are no mysteries. No "I’ll figure it out when I get there." No architectural decisions being made at 2am.',
        'The blueprint IS the product. The code is just construction.',
        '## What This Planning Unlocked',
        'For this particular project, here’s what that clarity created:',
        '<strong>A 3-month development roadmap that both the client and I believe in</strong>, because it’s built on defined screens, not vague feature descriptions. Month 1 handles the core workflow (receipt through approval). Month 2 builds the execution engine (pre-construction checklists through change orders). Month 3 closes the loop (billing, client portal, archive).',
        '<strong>Intentional scope decisions</strong>: 7 items explicitly deferred with clear reasoning for each. Construction workflows, vendor management, automated integrations. All acknowledged, all documented, all moved to future phases. Not forgotten. Chosen.',
        '<strong>A data architecture designed for where the platform is going</strong>, not just where it is. JSONB metadata fields for extensibility. Soft deletes everywhere. Timestamp tracking on every record. Row-level security that ensures the field crew never sees pricing and the client never sees margins.',
        '<strong>And a client who can look at these documents and see their entire business reflected back</strong>: clearly, accurately, and organized in a way that makes the path forward obvious.',
        'That clarity? That’s what I build.',
        '> ryan',
        'What does your planning process look like before you start building? Whether you’re a solo builder, part of a team, or hiring someone to build for you, I’m curious how much of the thinking happens before the typing.',
        'Would love to hear what’s working for you.',
        'Grateful for the work and the people it serves.<br><br>Your friend in Costa Rica 🌴'
      ] }
  ];

  const QUOTES = [
    { id: 'ryan', pull: '…we wouldn’t be where we are today without him.', full: 'I’ve had the privilege of working with Brian for over 15 years across multiple projects, and he’s been an absolute game changer for our business. He’s the person I go to when I have an idea that needs to be brought to life, and every time, he delivers beyond expectations. Brian has elevated our company in ways that are hard to put into words. His insight, creativity, and ability to execute have played a huge role in our growth and continued success. Quite honestly, we wouldn’t be where we are today without him. If you’re looking for someone who truly understands how to take a vision and turn it into something real, Brian is the one.', who: 'Ryan Nedza', role: 'Owner, Associated Restaurant Services', ok: true },
    { id: 'joann-hours', pull: '…this is easily going to save me 3-4 hours or more a week!', full: 'I love this! I will say this is easily going to save me 3-4 hours or more a week!', breakAfter: 'save me', who: 'JoAnn Soltis', role: 'Vice President, All Maintenance Solutions', ok: true },
    { id: 'phil', pull: 'Everything came out better than I could have imagined.', full: 'I don’t think this ambitious new line of business would be possible without the software Brian built in an incredibly short time span. Everything came out better than I could have imagined.', who: 'Phil L.', role: 'Lead Tech, Associated Restaurant Services', ok: true },
    { id: 'denis', pull: '…a refreshing level of joy and dedication to every project.', full: 'Brian has a unique ability to build and lead highly effective teams. Whether developing immersive interactive experiences or overseeing the entire creative process, he brings a refreshing level of joy and dedication to every project.', who: 'Denis Aumiller', role: 'Creative Director, LVMH', ok: true },
    { id: 'joann-more', only: 'ams', pull: 'So much more than I could have ever asked for.', full: 'You and team make it AMAZING! So much more than I could have ever asked for.', who: 'JoAnn Soltis', role: 'Vice President, All Maintenance Solutions', ok: true },
    { id: 'matt', pull: 'Brian is an enthusiastic innovator…', full: 'Brian is an enthusiastic innovator and has created a training platform well suited for upskilling today’s generation of employees — with excellent dashboards for management to monitor progress and identify areas of opportunity.', who: 'Matt Phillips', role: 'District Manager, Starbucks', ok: true },
    { id: 'dillan', pull: 'It’s just so much better than any other digital training…', full: 'It’s just so much better than any other digital training that our team has experienced.', who: 'Dillan J.', role: 'ASM, Starbucks', ok: true },
    { id: 'jen', pull: 'This is more than a cost savings strategy.', full: 'Having this training virtual allows us to scale faster, impact more partners and be nimble with prioritization and new equipment. … This is more than a cost savings strategy. When we improve partner confidence, we improve sentiment and retention across the organization.', who: 'Jen Pivarnik', role: 'Regional Director, Starbucks', ok: true },
    { id: 'scott', only: 'ams', pull: '', full: '', told: 'Scott says the platform has already saved the AMS team “hundreds of hours.”', who: 'Scott Soltis', role: 'President, All Maintenance Solutions', ok: true },
    { id: 'rob', face: ['rob', 'Rob Wcislo, drawn as an engraving'], pull: '…a clear, professional way to explain what we do and showcase our work.', full: 'Brian brought a fast turnaround and real enthusiasm to building Global Infracom’s brand and website. The new brand and site give us a clear, professional way to explain what we do and showcase our work. We’re proud to put them in front of prospective customers and partners.', who: 'Rob Wcislo', role: 'Managing Partner, Global Infracom', ok: true, aside: 'Same last name, yes. He’s my cousin. He still had to like it.' }
  ];

  // Each of these becomes its own page, with the short answer first. `video` marks where a 60 second clip belongs.
  const ANSWERS = [
    { id: 'what-does-brian-wcislo-do', q: 'What does Brian Wcislo do?', a: 'Brian Wcislo is an independent designer in Costa Rica who makes websites, apps, brands, interactive experiences and custom software. One person draws it, writes it and builds it. The larger software projects run through a studio, Field. Form. Function.', tags: 'who are you designer about work services hire', video: true },
    { id: 'website-that-does-not-look-like-a-template', q: 'Who can design a website that doesn’t look like a template?', a: 'I can, and I won’t start with a template to do it. Every site begins with one idea that belongs only to you, then gets designed and coded around that. For Global Infracom it was a letter hiding in a shape. For this site it was a line.', tags: 'website custom web design unique template brand logo', link: 'global-infracom', video: true },
    { id: 'outgrown-our-spreadsheet', q: 'We’ve outgrown our spreadsheet. What comes next?', a: 'A map, then a prototype, then the real thing. I design custom platforms for companies whose spreadsheet got too good to replace casually. For AMS, a national maintenance company, that meant designing a home for 39 tabs and migrating 22,000+ past jobs. It starts with how your work really moves, not with code.', tags: 'outgrown spreadsheet excel software app custom dispatch work order field service', link: 'ams-facilities-platform', video: true },
    { id: 'how-long-does-it-take', q: 'How long does a project take?', a: 'A focused brand and website took five days for Global Infracom. ARS Flows, the software that runs a whole refurbishment business, took nine weeks to a working system. Yours depends on how many people have to say yes, and that is the honest answer everywhere.', tags: 'time timeline fast weeks days deadline how long' },
    { id: 'what-does-it-cost', q: 'What does it cost?', a: 'It depends on the size of the thing, so I’d rather ask than guess. Tell me what you’re making and what feels comfortable. If it doesn’t fit, I’ll say so in the first reply and point you somewhere good.', tags: 'price pricing cost budget afford expensive rate' },
    { id: 'do-you-work-alone', q: 'Do you work alone?', a: 'I lead every project myself and bring in people I’ve trusted for years: Pixouls for development, Custom Video Productions for video, Creative Like for marketing. You talk to me, all the way through.', tags: 'team alone freelance agency collaborators developer' },
    { id: 'do-you-use-ai', q: 'Do you use AI?', a: 'Every day, as a thinking partner. It helps me map a process, test an idea or build a rough version by lunch. It doesn’t decide what’s worth making. That takes taste, and about 25 years.', tags: 'ai artificial intelligence chatgpt claude automation', link: 'build-the-blueprint' },
    { id: 'where-are-you-based', q: 'Where are you, and does that work for us?', a: 'On a mountain in Costa Rica, on Central Standard Time all year round. I’ve worked with clients in the United States for decades. The internet is good. The commute is excellent.', tags: 'where location timezone remote costa rica based' },
    { id: 'when-should-i-not-hire-you', q: 'When should I not hire you?', a: 'If an off-the-shelf tool already fits, buy it. If you need forty near-identical pages by Friday, a template will serve you better. I’m useful when the thing is hard to explain, or when it deserves to be loved.', tags: 'not hire bad fit wrong honest', video: true }
  ];

  const USES = { updated: 'February 2026', groups: [
    ['Dev stack', [['React / Next.js', 'Web apps and marketing sites'], ['React Native', 'iOS and Android apps'], ['TypeScript', 'Everything, always'], ['Supabase', 'Auth, database, realtime, storage'], ['Node.js', 'APIs and server-side logic'], ['Tailwind CSS', 'Utility-first styling'], ['Vercel / Netlify', 'Hosting and deploy pipelines']]],
    ['Design', [['Figma', 'UI design and prototyping'], ['Whimsical', 'Wireframes and flow diagrams'], ['Adobe Creative Suite', 'When the job calls for it']]],
    ['AI and automation', [['Claude', 'Deep thinking and writing partner'], ['Cursor', 'AI-native code editor'], ['ChatGPT', 'Brainstorming and quick research'], ['v0 by Vercel', 'Rapid UI prototyping']]],
    ['Productivity', [['Linear', 'Project and task management'], ['Notion', 'Docs, specs and knowledge base'], ['Slack', 'Team communication'], ['Loom', 'Async video walkthroughs'], ['GitHub', 'Version control and collaboration']]],
    ['Hardware', [['MacBook Pro', 'Primary machine'], ['iPad Pro', 'Testing, sketching, reading']]],
    ['The office', [['Costa Rica', 'The permanent backdrop'], ['Morning yoga', 'Before the first line of code'], ['Local coffee', 'The real fuel']]]
  ] };

  const ABOUT = {
    // The commute: a real photo goes here as { img: 'cow', alt: '...' }, or { video: 'cow.mp4', alt: '...' }. Until then the line fills in.
    commute: { draw: 'cow', alt: 'A cow walking down the road, drawn in one line', caption: 'The commute. Traffic was terrible.' },
    title: 'The through line.',
    text: [
      'I’m a designer who got obsessed with making things actually work. Twenty-five years, ten startups, one very patient guitar.',
      'I live on a mountain in Costa Rica, just below the highest peak in the country. I paint, I write songs, I do yoga, and I build things that behave a little like all three.',
      'Before the mountain I spent a decade on [[4O1!]] Creative, an agency I started with my college roommate and best friend, Curtis Johnson. It grew to a team of twelve, worked with Mack Trucks, Olympus and the YWCA, and was acquired in its eighth year.'
    ]
  };

  root.CONTENT = { SITE, SERVICES, WORK, TOYS, BENCH, POSTS, QUOTES, ANSWERS, ABOUT, USES };
})(typeof window !== 'undefined' ? window : globalThis);
