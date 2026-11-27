// The four legal pages. Plain English, describing what the site and the business actually do.
// If a practice changes (new analytics tool, newsletter, payment provider, terms), update the page and UPDATED.
export default function legalPages({ page, band, sec, table, C, PHONE, TEL, EMAIL, NAME }) {
  const UPDATED = '27 November 2026';
  const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
  const phone = `<a href="${TEL}">${PHONE}</a>`;
  const address = "Goldhurst House, Parr's Way, London W6 9AN";
  const who = `${NAME} is the catering business of The Reach Riverside, ${address}. ${C('legal business name, company number and VAT number')}`;
  const ul = (l) => `<ul>${l.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const doc = (file, title, intro, parts) => page(file, {
    title: `${title} | ${NAME}`,
    desc: intro,
    body: [
      band('mid', title, `${intro}<br><small>Last updated ${UPDATED}</small>`).replace('<h2>', '<h1>').replace('</h2>', '</h1>'),
      sec('white', `<div class="doc">${parts.map(([h, ...b]) => `<h2>${h}</h2>${b.map((x) => (x.startsWith('<') && !x.startsWith('<a') && !x.startsWith('<b>') ? x : `<p>${x}</p>`)).join('')}`).join('')}</div>`),
    ].join('\n'),
  });

  doc('privacy-policy.html', 'Privacy Policy', 'What we collect, why we collect it, and your rights.', [
    ['Who we are', who, `We are the controller of the personal information described here. Contact us about privacy at ${mail}, on ${phone}, or by post at the address above.`],
    ['What we collect', ul([
      '<b>Enquiries:</b> your name, email, phone number, company, event date, headcount, venue or postcode, event type, service level, budget and anything else you tell us.',
      '<b>Dietary and allergy details:</b> for you or your guests. These can reveal information about health or religious belief.',
      '<b>Bookings:</b> your quotation, order, invoices, payments and our messages with you. Card payments are handled by our payment providers.',
      '<b>Website use:</b> technical and usage information described in our <a href="cookies.html">Cookie Policy</a>.',
    ])],
    ['Why we use it, and our legal basis', table(['Purpose', 'Legal basis'], [
      ['Answering your enquiry and preparing a quotation', 'Steps you ask us to take before a contract; our legitimate interest in replying to business enquiries'],
      ['Delivering your catering and taking payment', 'Performing our contract with you; for company bookings, our legitimate interest in dealing with your staff'],
      ['Planning around dietary needs and allergies', 'Your explicit consent'],
      ['Accounts, tax and food safety records', 'Legal obligation'],
      ['Running, securing and measuring the website', 'Our legitimate interest in a working, safe website'],
      ['Handling complaints and legal claims', 'Legal obligation and our legitimate interests'],
    ]), 'Please share other people\'s dietary or allergy details only if they are happy for you to. You can withdraw consent at any time, though we may then be unable to cater safely for that need. We need your contact details to reply to you; without them we cannot.', 'We do not sell your information, and we do not add you to marketing lists from an enquiry.'],
    ['Who we share it with', ul([
      'Wix, which hosts this website and receives the enquiry form.',
      'Adobe Fonts, which receives technical details such as your IP address when it delivers our typeface.',
      'Our payment, email, accounting and IT providers.',
      'Staff, drivers, venues and suppliers who need details to deliver your event.',
      'Professional advisers, insurers, regulators or authorities where the law requires or permits it.',
    ])],
    ['Transfers outside the UK', 'Some providers, including Wix and Adobe, may process information outside the UK. Where they do, we rely on UK adequacy regulations or approved safeguards such as the International Data Transfer Agreement or Addendum. Ask us for details.'],
    ['How long we keep it', ul([
      'Enquiries that do not become bookings: up to 12 months.',
      'Booking, invoice and payment records: six years after the end of the financial year.',
      'Dietary and allergy details: only as long as needed for your event and any related query or claim.',
    ]), C('retention periods match how records are actually kept')],
    ['Your rights', 'You can ask us to give you a copy of your information, correct it, delete it, restrict how we use it, or transfer it. You can object to use based on legitimate interests, and withdraw consent where we rely on it. These rights have some legal limits. We will not normally charge, and we aim to respond within one month.'],
    ['Complaints', `Email ${mail} with "Data protection complaint" in the subject, write to us or call. We will acknowledge your complaint within 30 days, look into it without undue delay and tell you the outcome.`, 'You can also complain to the Information Commissioner\'s Office, the UK regulator, at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a> or on 0303 123 1113.'],
    ['Changes', 'We will post any changes on this page and update the date above.'],
  ]);

  doc('cookies.html', 'Cookie Policy', 'What this website stores on your device, and how to control it.', [
    ['What these technologies are', 'Cookies are small files a website saves on your device. Browser storage does a similar job. This policy covers both.'],
    ['Cookies', 'Set by Wix, our website host.', table(['Name', 'What it does', 'How long'], [
      ['ssr-caching', 'Helps pages load efficiently', 'Up to 24 hours'],
      ['bSession', 'Measures that the hosting system is working effectively', 'Up to 24 hours'],
      ['client-session-bind', 'Protects the site\'s connections from misuse', 'Until you close your browser'],
      ['server-session-bind', 'Protects the site\'s connections from misuse', 'Until you close your browser'],
    ])],
    ['Browser storage', table(['Name starts with', 'What it does', 'How long'], [
      ['wix-visitor-', 'Holds an anonymous visitor pass so the enquiry form can load and send', 'Until you clear it'],
      ['wixSiteScript:', 'Holds an anonymous pass for Wix website services, including visit measurement', 'Until you clear it'],
      ['wixViewerSessionId', 'Groups the pages viewed in one visit', 'Until you close the tab'],
    ])],
    ['Visit and performance measurement', 'Wix collects information about visits and page performance, such as pages viewed, device and browser type and loading speed, so the site can be monitored and improved.'],
    ['Other services', 'Our typeface comes from Adobe Fonts and our video from Wix. Your browser sends them technical details, such as your IP address, to receive those files. Links to other websites, including maps and restaurant booking, follow those sites\' own policies.'],
    ['Your choices', 'You can block or delete cookies and site storage in your browser settings. If you block them all, parts of the site, including the enquiry form, may not work.', `To object to visit measurement, or to ask a question, email ${mail}. See also our <a href="privacy-policy.html">Privacy Policy</a>.`],
  ]);

  doc('terms.html', 'Terms &amp; Conditions', 'The terms for using this website and booking our catering.', [
    ['About these terms', who, 'Your written quotation and these terms make up our agreement. If they differ, the quotation applies. "Consumer" means someone booking for purposes outside their trade or business.'],
    ['Quotations and bookings', 'Website prices are starting prices, not offers. Your quotation sets out the menu, price, VAT, delivery, staffing, equipment and any other charges, and how long it is valid. A booking is confirmed when we accept it in writing and receive any deposit, payment or approved purchase order it requires.'],
    ['Notice and minimum orders', 'Notice periods and minimum order values are shown on our <a href="pricing.html">prices page</a>. Christmas bookings must be made at least one week before the event date, and the final order date for Christmas Eve and Christmas Day is 17 December. All bookings depend on availability.'],
    ['Payment', ul([
      'Private events: a 30% deposit secures the booking, with the balance due seven days before the event.',
      'Small orders may need full payment on confirmation.',
      'Approved corporate customers may confirm with a purchase order and pay within 30 days of invoice.',
      'We accept debit and credit cards, bank transfers, secure payment links and corporate invoices.',
      'If a business customer pays late, we may charge interest and costs allowed by late payment law.',
    ])],
    ['Final numbers and changes', 'We need final guest numbers 3 working days before for up to 30 guests, 5 working days before for 31 to 100 guests, and 7 working days before for more than 100. Increases depend on availability. Reductions after the deadline may still be charged at the confirmed number. Ask for other changes in writing; we will tell you of any change in price before making it.'],
    ['If you cancel', 'Tell us in writing. For larger events, the charge depends on how much notice we receive:', table(['Notice before the event', 'Charge'], [
      ['More than 30 days', 'Reasonable committed costs'], ['15–30 days', 'Up to 30%'], ['7–14 days', 'Up to 50%'], ['Less than 7 days', 'Up to 100%'],
    ]), 'Percentages apply to the quoted price. We charge no more than our reasonable losses and committed costs, take off costs we save or can recover, and refund anything you have paid above the charge.', 'Because we provide catering for a specific date, the 14-day cancellation period that applies to many online or phone purchases does not apply (Consumer Contracts Regulations 2013, regulation 28).'],
    ['If we cancel or cannot deliver', 'If we cannot provide your booking, including because of events beyond our reasonable control, we will tell you as soon as we can, offer an alternative where possible and refund what you have paid for anything we do not provide. If a dish or ingredient is unavailable, we may offer a substitute of similar quality, and will agree it with you first wherever possible, always checking allergens.'],
    ['Allergies and dietary needs', 'Tell us about allergies and dietary requirements before you confirm. We provide allergen information for our menus, but our kitchen handles allergens and we cannot guarantee any dish is free of every trace. Please share the information we give you with your guests.'],
    ['Delivery, venues and food safety', 'You are responsible for accurate address, access and contact details, permission to use the venue, and somewhere suitable for us to set up. Extra parking, congestion, access or collection charges may apply. Once food is delivered or collected, keep, handle and serve it as we advise, and within the times we give.'],
    ['Equipment', 'Hired equipment remains ours or our supplier\'s. Return it in the condition provided, allowing for fair wear. We may charge the reasonable cost of repairing or replacing items lost or damaged while in your care.'],
    ['Alcohol', 'Alcoholic drinks are supplied only where the appropriate licensing is in place. We do not serve anyone under 18 and may ask for identification or refuse service.'],
    ['Problems and complaints', `Tell us as soon as possible, ideally during the event, so we can put it right. Call ${phone} or email ${mail}. If you are a consumer, our services must be carried out with reasonable care and skill, and goods must be of satisfactory quality and as described. Nothing here affects your statutory rights.`],
    ['Our responsibility', 'We do not limit or exclude liability for death or personal injury caused by negligence, for fraud, or for anything else the law does not allow us to limit. We are responsible to consumers for foreseeable loss caused by our breach or lack of care. For business customers, we are not liable for lost profit, business or goodwill or for indirect loss, and our total liability for a booking is limited to the price of that booking.'],
    ['Using this website', 'We take care to keep information accurate, but menus, prices and availability can change. The text, design, logo and images belong to us or our licensors; please do not reuse them without permission. We are not responsible for other websites we link to. Our <a href="privacy-policy.html">Privacy Policy</a> and <a href="cookies.html">Cookie Policy</a> explain how we handle information.'],
    ['Law', 'These terms follow the law of England and Wales, and its courts deal with disputes. Consumers living in Scotland or Northern Ireland may also use their local courts and keep the protection of their local law.'],
  ]);

  doc('accessibility.html', 'Accessibility Statement', 'We want everyone to be able to use this website.', [
    ['Our aim', 'We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. We have not had an independent accessibility audit.'],
    ['What we have built in', ul([
      'Pages that resize for phones, tablets and desktop screens, and support browser zoom.',
      'A "skip to content" link, headings and labelled form fields.',
      'Keyboard access to menus, questions and the enquiry form.',
      'Reduced animation when your device asks for less motion.',
    ])],
    ['Known limits', ul([
      'The video on the home page plays automatically, without sound, and has no pause button.',
      'Many photographs are still placeholders. Descriptions will be checked when final images are added.',
    ])],
    ['Need help or found a problem?', `Tell us the page and what went wrong. Email ${mail} or call ${phone}, and we can also give you menu or booking information another way. We aim to reply by the next working day.`, 'If you are not satisfied with our response, the Equality Advisory and Support Service can advise you: <a href="https://www.equalityadvisoryservice.com/">equalityadvisoryservice.com</a>.'],
  ]);
}
