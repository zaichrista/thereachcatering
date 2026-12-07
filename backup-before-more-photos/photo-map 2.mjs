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
};

export const PHOTOS = {
  // drop-down menu thumbnails
  'Office &amp; Meeting Catering': ['sandwiches'], 'The Conference': ['sandwich-counter', '50% 35%'], 'Events &amp; Service Levels': ['hot-buffet', '50% 55%'],
  'The Celebration': ['bar-guests', '70% 50%'], 'The Morning Table': ['pastries'], 'The Working Lunch': ['hot-buffet', '60% 50%'],
  'The Long Table': ['sharing-spread', '50% 60%'], 'The Reception': ['red-wine', '60% 55%'], 'Prices &amp; how to order': ['salads'],
  'Dietary &amp; allergens': ['salad-bowl'], FAQs: ['dips'], 'Choosing a caterer': ['chef-serving', '30% 40%'],
  // home
  'Video or photo: our food at a client event': ['buffet-wide', '45% 55%'],
  'Breakfast pastries, yoghurt pots and fruit': ['pastry-table', '50% 55%'], 'A hot buffet set up in an office': ['hot-buffet', '50% 55%'],
  'A conference catering station': ['sandwich-counter', '50% 45%'], 'A Mediterranean sharing feast': ['sharing-spread', '50% 65%'],
  'Canapés being passed': ['sliders'], 'A celebration table': ['sharing-spread', '50% 62%'],
  'A single plate, shot from above': ['salad-bowl'], 'The Reach Riverside on the Thames': ['dining-chandeliers', '50% 55%'],
  'Dips and bread': ['dips'], 'A hot buffet': ['chef-serving', '45% 50%'], 'A reception table': ['red-wine', '55% 50%'],
  'Our event photo: conference': ['team-buffet', '50% 22%'], 'Our event photo: buffet': ['buffet-wide'], 'Our event photo: reception': ['bar-guests'],
  // catering + office
  'Wide shot: a full buffet at one of our events': ['buffet-wide', '50% 60%'], 'Platters ready to leave': ['sandwich-counter', '50% 70%'], 'A meeting lunch': ['chef-serving'],
  'Team lunch on a meeting table': ['chef-serving', '50% 55%'], 'Platters from above': ['salads', '50% 55%'], 'The kitchen pass': ['skewers'],
  'Lunch by the river': ['dining-pink', '50% 65%'], 'Sandwiches and wraps': ['sandwiches'], Salads: ['salads', '50% 45%'],
  // events
  'Evening reception': ['bar-guests', '50% 50%'], 'Canapés on a tray': ['sliders'], 'Sharing table, plates in the middle': ['sharing-spread', '50% 70%'],
  'Cocktails by the river': ['red-wine', '55% 55%'], 'A long table, set': ['dining-pink', '40% 70%'], 'A launch': ['bar-guests', '30% 50%'],
  'A celebration': ['bar-guests', '80% 50%'], 'A long table': ['dining-pink', '50% 70%'],
  // menus
  'The full menu on one table': ['sharing-spread', '50% 58%'],
  'A breakfast spread': ['pastry-table', '50% 55%'], Pastries: ['pastries'], 'Fruit and yoghurt': ['yoghurt'], 'Coffee service': ['coffee-cups'],
  'A working lunch buffet': ['buffet-wide', '40% 55%'],
  // working lunch closing row
  'Sandwiches ready to serve': ['sandwich-counter', '50% 45%'], 'A hot lunch buffet': ['hot-buffet', '50% 55%'], 'Fresh salads': ['salads'],
  // conference
  'Our conference catering, mid-service': ['team-buffet', '50% 28%'], 'Our team setting up a conference lunch': ['team-buffet', '50% 20%'],
  'Our event photo: morning arrival': ['pastry-table', '50% 50%'], 'Our event photo: the lunch buffet': ['chef-serving'], 'Our event photo: evening reception': ['red-wine'],
  'Registration coffee': ['coffee-cups'], 'Conference lunch': ['buffet-wide'], 'Networking drinks': ['bar-guests'],
  // long table + reception
  'Plates in the middle of the table': ['sharing-spread', '50% 70%'], 'Cold mezze': ['dips'], 'From the grill': ['skewers'], 'Something sweet': ['sweets'],
  'Canapés': ['sliders'], 'Bowl food': ['salads', '50% 55%'], 'A cocktail station': ['bar-guests', '20% 55%'],
  // celebration
  'Sharing feast': ['sharing-spread', '50% 75%'], 'Themed buffet': ['hot-buffet', '50% 55%'], 'Canapé reception': ['sliders'],
  'Our team serving at a private event': ['chef-serving', '35% 50%'], 'A wedding table': ['dining-chandeliers', '70% 75%'],
  'A birthday at home': ['sweets'], 'A family gathering': ['sharing-spread', '50% 60%'],
  // pricing + about
  'A priced platter': ['sandwiches'], 'The restaurant and the river': ['dining-chandeliers', '50% 52%'],
  'Our catering at a client event': ['buffet-wide', '45% 55%'], 'The kitchen at Goldhurst House': ['hot-buffet', '65% 30%'],
  'The dining room': ['dining-pink', '50% 55%'], 'The team': ['team-buffet', '50% 18%'],
  // resources, FAQ, allergens, guides, contact
  'Someone planning a lunch order': ['sandwich-counter', '50% 55%'], 'An order being packed': ['sandwiches'], 'A caterer answering questions': ['chef-serving', '25% 40%'],
  'Labelled dishes': ['hot-buffet', '40% 60%'], 'A question over lunch': ['team-buffet', '50% 25%'], 'A table of shared plates': ['sharing-spread', '50% 68%'],
  'Two people talking over plates': ['chef-serving', '55% 40%'], 'Plates ready to leave the kitchen': ['skewers'],
};
