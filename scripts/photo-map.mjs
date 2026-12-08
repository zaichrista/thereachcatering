// Which photo fills each image space. Key = the image space's label in build-pages.mjs; value = [photo, focal point].
// Alt text describes what is really in the photo. A label missing from this map stays a visible placeholder.
export const ALT = {
  'team-buffet': 'Our team setting out a buffet, with fruit skewers and dips in the foreground',
  dips: 'Bowls of dips topped with olive oil and olives, beside croutons',
  'dining-pink': 'The dining room at The Reach Riverside, with a long table laid beside pink banquettes',
  'sandwich-counter': 'Sandwiches, filled rolls, focaccia and macarons laid along a counter',
  'coffee-cups': 'Cups, saucers and macarons ready for coffee service',
  'buffet-wide': 'A chef beside a long buffet of sandwiches, rolls and hot dishes',
  'bar-guests': 'Guests at the bar during an event, with wine glasses and white flowers',
  macarons: 'Boards of macarons beside cookies and sandwiches',
  sweets: 'Assorted macarons and cookies',
  'red-wine': 'Glasses of red wine poured and ready for guests',
  'chef-serving': 'A chef serving a guest from a hot buffet',
  sandwiches: 'Rows of freshly cut sandwiches on wooden boards',
  'dining-chandeliers': 'Tables laid under chandeliers in the restaurant dining room',
  'sharing-spread': 'A long table of skewers, sliders, dips, halloumi and meatballs',
  skewers: 'Trays of golden chicken skewers',
  sliders: 'Rows of mini beef sliders on a wooden board',
  salads: 'Four bowls of chopped salad with pomegranate, seen from above',
  'salad-bowl': 'A bowl of chopped salad with pomegranate, seen from above',
  'pastry-table': 'A breakfast table of croissants, pastries, yoghurt pots and fruit skewers',
  pastries: 'Croissants, pains au chocolat and Danish pastries',
  yoghurt: 'Yoghurt and granola pots with fresh fruit',
  'hot-buffet': 'A hot buffet in chafing dishes with labelled dishes and a chef standing by',
  'drinks-station': 'A drinks station with cups, tea, juice, water and soft drinks beside coffee machines',
  'tea-and-juice': 'Cups and saucers, tea, glasses of juice and bottled water laid out ready',
  'sandwich-platters': 'Sandwich platters, bagels and rolls with labelled allergen cards along a counter',
  'two-chefs': 'Two chefs behind a hot buffet with salad and cooked dishes',
  'sweet-counter': 'Macarons, cookies and sandwiches on a counter, with cups ready for coffee',
  canapes: 'Trays of canapés, sliders, prawns, pastries and tomato skewers on a dark cloth',
  'drinks-table': 'Wine bottles, ice buckets and glasses set out for a reception',
  mezze: 'Plates of arancini, spiced paneer, halloumi, tomato and mozzarella skewers and flatbread',
  'breakfast-pots': 'Pastries, yoghurt and granola pots and tiers of fruit skewers',
  'granola-pots': 'Rows of yoghurt and granola pots topped with blueberries and grapes',
  'grill-skewers': 'Spiced chicken skewers piled in a warming dish',
  'restaurant-buffet': 'Chafing dishes set along a table beside red banquette seating',
  cauliflower: 'Roasted cauliflower on a pale sauce with herb oil, surrounded by small plates',
  'dishes-above': 'A table of fish, pasta, halloumi, prawns, dips and arancini seen from above',
  pasta: 'Prawn tagliatelle being lifted from the plate, with a glass of red wine behind',
  'cheese-salad': 'A salad with grilled goat\'s cheese, tomatoes and walnuts seen from above',
  'arancini-halloumi': 'Arancini and grilled halloumi on two long plates, seen from above',
};

export const PHOTOS = {
  // drop-down menu thumbnails
  'Office &amp; Meeting Catering': ['sandwiches'], 'The Conference': ['drinks-station', '45% 60%'], 'Events &amp; Service Levels': ['hot-buffet', '50% 55%'],
  'The Celebration': ['bar-guests', '70% 50%'], 'The Morning Table': ['breakfast-pots', '50% 60%'], 'The Working Lunch': ['hot-buffet', '60% 50%'],
  'The Long Table': ['mezze', '50% 55%'], 'The Reception': ['canapes', '55% 55%'], 'Prices &amp; how to order': ['dishes-above'],
  'Dietary &amp; allergens': ['cheese-salad'], FAQs: ['dips'], 'Choosing a caterer': ['pasta', '50% 45%'],
  Breakfast: ['breakfast-pots', '50% 60%'], 'Mid-morning': ['coffee-cups'], Lunch: ['hot-buffet', '60% 50%'], Dinner: ['mezze', '50% 55%'], 'Weddings &amp; events': ['bar-guests', '70% 50%'],
  'Cater by time of day': ['breakfast-pots', '50% 60%'], 'Cater by event': ['bar-guests', '50% 50%'],
  // home
  'Video or photo: our food at a client event': ['buffet-wide', '45% 55%'],
  'Breakfast pastries, yoghurt pots and fruit': ['pastry-table', '50% 55%'], 'A hot buffet set up in an office': ['hot-buffet', '50% 55%'],
  'A conference catering station': ['drinks-station', '45% 55%'], 'A Mediterranean sharing feast': ['mezze', '50% 55%'],
  'Canapés being passed': ['canapes'], 'A celebration table': ['sharing-spread', '50% 62%'],
  'A single plate, shot from above': ['cheese-salad'], 'The Reach Riverside on the Thames': ['dining-chandeliers', '50% 55%'],
  'Dips and bread': ['dips'], 'A hot buffet': ['chef-serving', '45% 50%'], 'A reception table': ['drinks-table'],
  'Our event photo: conference': ['team-buffet', '50% 22%'], 'Our event photo: buffet': ['buffet-wide'], 'Our event photo: reception': ['bar-guests'],
  // catering + office
  'Wide shot: a full buffet at one of our events': ['buffet-wide', '50% 60%'], 'Platters ready to leave': ['sandwich-platters', '45% 60%'], 'A meeting lunch': ['chef-serving'],
  'Team lunch on a meeting table': ['chef-serving', '50% 55%'], 'Platters from above': ['arancini-halloumi'], 'The kitchen pass': ['two-chefs', '50% 35%'],
  'Lunch by the river': ['pasta', '50% 55%'], 'Sandwiches and wraps': ['sandwich-platters', '40% 60%'], Salads: ['salads', '50% 45%'],
  // events
  'Evening reception': ['bar-guests', '50% 50%'], 'Canapés on a tray': ['canapes'], 'Sharing table, plates in the middle': ['mezze', '50% 55%'],
  'Cocktails by the river': ['drinks-table'], 'A long table, set': ['dining-chandeliers', '50% 70%'], 'A launch': ['drinks-station', '45% 55%'],
  'A celebration': ['sharing-spread', '50% 60%'], 'A long table': ['dining-pink', '50% 70%'],
  // menus
  'The full menu on one table': ['dishes-above', '50% 50%'],
  'A breakfast spread': ['breakfast-pots', '50% 55%'], Pastries: ['pastries'], 'Fruit and yoghurt': ['granola-pots'], 'Coffee service': ['tea-and-juice', '35% 50%'],
  'A working lunch buffet': ['buffet-wide', '40% 55%'],
  // working lunch closing row
  'Sandwiches ready to serve': ['sandwich-counter', '50% 45%'], 'A hot lunch buffet': ['hot-buffet', '50% 55%'], 'Fresh salads': ['salads'],
  // conference
  'Our conference catering, mid-service': ['team-buffet', '50% 28%'], 'Our team setting up a conference lunch': ['sandwich-platters', '60% 45%'],
  'Our event photo: morning arrival': ['drinks-station', '45% 60%'], 'Our event photo: the lunch buffet': ['chef-serving'], 'Our event photo: evening reception': ['red-wine'],
  'Registration coffee': ['tea-and-juice'], 'Conference lunch': ['buffet-wide'], 'Networking drinks': ['bar-guests'],
  // long table + reception
  'Plates in the middle of the table': ['sharing-spread', '50% 70%'], 'Cold mezze': ['dips'], 'From the grill': ['grill-skewers', '50% 55%'], 'Something sweet': ['sweet-counter', '55% 60%'],
  'Canapés': ['sliders'], 'Bowl food': ['cauliflower', '50% 55%'], 'A cocktail station': ['drinks-table', '40% 50%'],
  // celebration
  'Sharing feast': ['mezze', '50% 55%'], 'Themed buffet': ['restaurant-buffet', '50% 55%'], 'Canapé reception': ['canapes', '45% 55%'],
  'Our team serving at a private event': ['chef-serving', '35% 50%'], 'A wedding table': ['dining-chandeliers', '70% 75%'],
  'A birthday at home': ['sweet-counter', '50% 60%'], 'A family gathering': ['dishes-above'],
  // pricing + about
  'A priced platter': ['arancini-halloumi'], 'The restaurant and the river': ['dining-chandeliers', '50% 52%'],
  'Our catering at a client event': ['buffet-wide', '45% 55%'], 'The kitchen at Goldhurst House': ['grill-skewers', '50% 55%'],
  'The dining room': ['dining-pink', '50% 55%'], 'The team': ['team-buffet', '50% 18%'],
  // resources, FAQ, allergens, guides, contact
  'Someone planning a lunch order': ['sandwich-counter', '50% 55%'], 'An order being packed': ['sandwiches'], 'A caterer answering questions': ['chef-serving', '25% 40%'],
  'Labelled dishes': ['sandwich-platters', '35% 70%'], 'A question over lunch': ['team-buffet', '50% 25%'], 'A table of shared plates': ['dishes-above'],
  'Two people talking over plates': ['pasta', '50% 40%'], 'Plates ready to leave the kitchen': ['cauliflower', '50% 55%'],
};
