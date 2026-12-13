// Central registry of all translatable UI strings.
// Keys are namespaced by page/component. Values are English defaults.
export const STRINGS: Record<string, string> = {
  // LanguageToggle
  "toggle.label": "Language",

  // Homepage
  "home.badge": "Free Resource",
  "home.title":
    "Have you or someone you know been detained by immigration officials?",
  "home.description":
    "Use this free site to help locate and contact people in immigration detention, understand their legal options, and find local community and legal support.",
  "home.cta": "Get Started",
  "home.about.title": "About This Site",
  "home.about.p1":
    "This site was created by the Immigrant Justice Lab, a network of attorneys, researchers, and students at the University of Michigan and Harvard University.",
  "home.privacy":
    "This site does not collect or share any information about you. We are not affiliated with ICE or any government agency.",

  // Common
  "common.state.search": "Search states…",
  "common.loading": "Loading",
  "common.state.noResults": "No states found.",
  "common.close": "Close",
  "common.state.clear": "Clear state",
  "common.city.clear": "Clear city",

  // Arrest page
  "arrest.back": "Back",
  "arrest.title": "Where was the person arrested?",
  "arrest.state.label": "State",
  "arrest.state.placeholder": "Select a state",
  "arrest.state.error": "Please select a state to continue.",
  "arrest.city.label": "City",
  "arrest.city.placeholder": "Type a city name...",
  "arrest.city.loading": "Loading cities…",
  "arrest.city.noResults": "No cities found.",
  "arrest.city.error": "Please select a city to continue.",
  "arrest.continue": "Continue",
  "arrest.help.cityNotListed": "Don't see the city?",
  "arrest.help.cityNotListed.note":
    "Choose the city closest to where the arrest happened. Your best guess is fine.",

  // Detention page (do you know where they are held?)
  "detention.back": "Back",
  "detention.title": "Do you know where the person is detained?",
  "detention.yes": "Yes",
  "detention.no": "No",
  "detention.error": "Please select Yes or No to continue.",
  "detention.continue": "Continue",

  // Facility page
  "facility.back": "Back",
  "facility.title": "Where is the person detained?",
  "facility.state.label": "State",
  "facility.state.placeholder": "Select a state",
  "facility.facility.label": "Detention Facility",
  "facility.facility.placeholder": "Select a facility",
  "facility.facility.search": "Search facilities…",
  "facility.facility.clear": "Clear facility",
  "facility.facility.noResults": "No facilities found for this state",
  "facility.facility.manual.label": "Other Detention Facility",
  "facility.facility.manual.placeholder": "Enter facility name",
  "facility.error": "Please select the required fields to continue.",
  "facility.continue": "Continue",
  "facility.help.notListed": "Don't see the facility name?",
  "facility.guidance.title": "How to Find the Facility Name",
  "facility.guidance.intro":
    "If you don't know the name of the detention facility, try these options:",
  "facility.guidance.tip1": "Ask another detainee — they may know the facility name",
  "facility.guidance.tip2": "Ask a guard or staff member at the facility",
  "facility.guidance.tip3": "Check any documents you received when the person was detained",
  "facility.guidance.tip4": "Look for signs or posted information inside the facility",
  "facility.guidance.tip5":
    "Contact a family member or friend who may have the facility information",
  "facility.guidance.outro":
    "Once you have the facility name, you can come back and enter it above.",

  // Results — known location — page / badges
  "resultsKnown.back": "Back",
  "resultsKnown.title": "Help for Detainees",
  "resultsKnown.arrestedIn": "Arrested in:",
  "resultsKnown.detainedIn": "Detained in:",
  "resultsKnown.unknownCity": "Unknown City",
  "resultsKnown.unknownState": "Unknown State",
  "resultsKnown.unknownFacility": "Unknown Facility",

  // Tabs
  "resultsKnown.tab.contact": "Contact the Person",
  "resultsKnown.tab.help": "Get Help",
  "resultsKnown.tab.legal": "Legal Options",

  // Intro (two variants)
  "resultsKnown.intro.orgsFound":
    "We're sorry that you or someone you know has been detained. We know this is a frightening time. This page has information to help you contact the person, as well as information about the detention facility, general and legal aid support organizations, and your legal options.",
  "resultsKnown.intro.noOrgs":
    "We're sorry that you or someone you know has been detained. We know this is a frightening time. This page has information to help you contact the person, information about the detention facility, and legal information.",

  // Contact tab
  "resultsKnown.contact.heading": "Contact the person",
  "resultsKnown.contact.noDetails":
    "Facility details not available in our database.",
  "resultsKnown.contact.commissaryIntro":
    "The facility website might have information about how to contact the detainee or send money to their commissary account for food, hygiene items, and other necessities.",
  "resultsKnown.contact.commissaryLink": "What is a commissary account?",
  "resultsKnown.contact.callHeading": "How to call a detention facility",
  "resultsKnown.contact.callIntro":
    "It's important to make contact with the detainee to ensure their wellbeing and gather details about their arrest.",
  "resultsKnown.contact.whatToSay.label": "What to say:",
  "resultsKnown.contact.whatToSay.script":
    "“Hello, I would like to contact [full name] who is detained at your facility. Can you provide information on how to reach them or add money to their commissary account?”",
  "resultsKnown.contact.tips.label": "Tips for the call:",
  "resultsKnown.contact.tips.1":
    "Have the person’s full name and date of birth ready.",
  "resultsKnown.contact.tips.2":
    "Ask about visiting hours, phone call procedures, and commissary account deposits.",
  "resultsKnown.contact.tips.3":
    "Be polite and patient—staff may be busy or have limited information.",
  "resultsKnown.contact.toDetainee.label":
    "What to say when you talk to the detainee:",
  "resultsKnown.contact.toDetainee.1":
    "Ask them for a detailed account of the arrest while memory is fresh.",
  "resultsKnown.contact.toDetainee.2": "Tell them not to sign anything.",
  "resultsKnown.contact.toDetainee.3":
    "Ask if they have an attorney and if they have a case pending.",

  // Commissary modal
  "resultsKnown.modal.commissary.title": "What is a commissary account?",
  "resultsKnown.modal.commissary.p1":
    "A commissary account is a prepaid account that allows detainees to purchase items from the facility store, which typically includes food, hygiene products, and other necessities.",
  "resultsKnown.modal.commissary.p2":
    "To add money to a commissary account, you can usually do so through a secure online portal, by phone, or by mailing a check or money order to the facility. Contact the facility directly to find out how their commissary system works.",

  // Org card (components/OrgCard.tsx, both results views)
  "orgCard.generalSupport": "General Support",
  "orgCard.legalSupport": "Legal Support",
  "orgCard.intakeForm": "Complete intake form",

  // Get Help tab — orgs found
  "resultsKnown.help.heading": "Get help from organizations",
  "resultsKnown.help.found.intro":
    "These organizations provide free support for detainees and their families. They may be able to help with community support, legal assistance, contacting the detainee, and other related services.",
  "resultsKnown.help.found.badge":
    "Verified organizations · Free or low-cost services",

  // Get Help tab — no orgs
  "resultsKnown.help.notFound.intro":
    "We don’t have verified organizations listed for this area yet. Here are some free resources that may be able to help.",
  "resultsKnown.help.notFound.legal.heading": "Find legal help near you",
  "resultsKnown.help.notFound.legal.desc":
    "Immi is a free tool created by nonprofit legal experts. Answer a few questions to find out what immigration options may be available, and get connected to free legal help in your area.",
  "resultsKnown.help.notFound.legal.cta": "Visit Immi",
  "resultsKnown.help.notFound.community.heading":
    "Find community support near you",
  "resultsKnown.help.notFound.community.desc":
    "Mutual Aid Hub is a map of community support networks across the United States. These are volunteer-run groups that help neighbors with practical needs like food, supplies, and other support.",
  "resultsKnown.help.notFound.community.cta": "Visit Mutual Aid Hub",
  "resultsKnown.help.notFound.list.heading":
    "Is your organization not listed here?",
  "resultsKnown.help.notFound.list.desc":
    "If you provide free legal or community support services to immigrants in this area, we’d like to hear from you.",
  "resultsKnown.help.notFound.list.cta": "Request to be listed",

  // Get Help tab — "What to expect" accordion
  "resultsKnown.help.expect.title": "What to expect when you contact an organization",
  "resultsKnown.help.expect.p1.bold": "You may need to wait.",
  "resultsKnown.help.expect.p1.body":
    "Many organizations have limited hours and high demand. If you reach voicemail, leave a message and try another organization while you wait.",
  "resultsKnown.help.expect.p2.bold": "Confirm who you’re speaking with.",
  "resultsKnown.help.expect.p2.body":
    "Before sharing details about yourself or your family, make sure you’re speaking with a real organization. If something feels wrong, hang up.",
  "resultsKnown.help.expect.p3.bold": "Services may be free or low cost.",
  "resultsKnown.help.expect.p3.body":
    "Organizations listed here do not charge upfront fees. Some may charge on a sliding scale based on your income. No one should ever ask you for full payment before you meet with them.",

  // Legal options tab
  "resultsKnown.legalTab.heading": "Learn about your legal options",
  "resultsKnown.legalTab.learnMore": "Learn more",
  "resultsKnown.legalTab.additional.heading": "Additional facility information",
  "resultsKnown.legalTab.additional.intro":
    "Important contact information for offices related to this detention facility.",
  "resultsKnown.legalTab.district.habeasLink": "File a Habeas Corpus Petition",

  // (legacy keys kept for any remaining references)
  "resultsKnown.options.court.title": "Immigration Court",
  "resultsKnown.options.court.description":
    "Immigration Court is where deportation cases are reviewed and decided. In Immigration Court, you can defend yourself against deportation, request release from detention, and request \"voluntary departure\" if you agree to leave the United States.",
  "resultsKnown.options.bonds.title": "Immigration Bonds",
  "resultsKnown.options.bonds.description":
    "When someone is detained by immigration officials, often the first legal step will be to determine if the person can request to be released from detention on an \"immigration bond.\"",
  "resultsKnown.options.habeas.title": "Habeas Corpus",
  "resultsKnown.options.habeas.description":
    "Sometimes a detainee can't ask for a bond hearing or their bond request is denied. In certain cases, they can instead ask to be released through a hearing in a different type of court. This requires making a specific kind of legal request — known as a \"habeas petition\" — in a U.S. Federal District Court.",
  "resultsKnown.other.iceOffice.title": "ICE Field Office",
  "resultsKnown.other.court.title": "District Court",

  // Results — unknown location — page
  "resultsUnknown.back": "Back",
  "resultsUnknown.title": "Locate a Person in Detention",
  "resultsUnknown.arrestedIn": "Arrested in:",
  "resultsUnknown.editLocation": "Edit arrest location",
  "resultsUnknown.intro":
    "After an arrest, immigration authorities usually take people to a short-term holding place first. Later, they are moved to a jail or detention center, sometimes in another state.",


  // Tab labels
  "resultsUnknown.tabs.callFacilities": "Call Facilities",
  "resultsUnknown.tabs.searchOnline": "Search Online",
  "resultsUnknown.tabs.getHelp": "Get Help",

  // Search Online tab
  "resultsUnknown.searchOnline.heading": "Search online",
  "resultsUnknown.searchOnline.timingBadge": "Arrests can take 2+ days to appear in search",
  "resultsUnknown.searchOnline.need.heading": "What you need to search",
  "resultsUnknown.searchOnline.need.anumber": "A-number",
  "resultsUnknown.searchOnline.need.anumberLink": "What's an A-number?",
  "resultsUnknown.searchOnline.need.or": "OR",
  "resultsUnknown.searchOnline.need.name": "Full exact name",
  "resultsUnknown.searchOnline.need.dob": "Date of birth",
  "resultsUnknown.searchOnline.need.country": "Country of birth",
  "resultsUnknown.searchOnline.ice.heading": "Search the ICE Detainee Locator",
  "resultsUnknown.searchOnline.ice.intro":
    "The ICE Detainee Locator lets you search for people currently held by ICE or CBP.",
  "resultsUnknown.searchOnline.ice.introBold":
    "It can take 2 days or more for a newly detained person to show up in the ICE Detainee Locator.",
  "resultsUnknown.searchOnline.ice.tips.label": "Important search tips",
  "resultsUnknown.searchOnline.ice.tips.1":
    "Spell the name exactly as it appears on government documents.",
  "resultsUnknown.searchOnline.ice.tips.2":
    "If that does not work, try different spellings.",
  "resultsUnknown.searchOnline.ice.tips.3":
    "If the person has more than one first or middle name, try each one separately or change the order.",
  "resultsUnknown.searchOnline.ice.tips.4":
    "If the person has more than one last name, try each one separately or change the order.",
  "resultsUnknown.searchOnline.ice.cta": "Open ICE Detainee Locator",
  "resultsUnknown.searchOnline.other.heading": "Other search tools to try",
  "resultsUnknown.searchOnline.vine.heading": "Search VINELink",
  "resultsUnknown.searchOnline.vine.intro":
    "VINELink is a free website that shows people held in many U.S. jails. Some jails also hold people for ICE.",
  "resultsUnknown.searchOnline.vine.howTo": "How to use VINELink",
  "resultsUnknown.searchOnline.vine.step1":
    "You do not need to create an account or give any information about yourself",
  "resultsUnknown.searchOnline.vine.step2":
    "Select the state where the person was arrested or is being held",
  "resultsUnknown.searchOnline.vine.step3": "Click the \"Search for Someone\" button",
  "resultsUnknown.searchOnline.vine.step4": "Select that you are searching for \"An Offender\"",
  "resultsUnknown.searchOnline.vine.step5": "Where it says \"whose,\" select \"Name\"",
  "resultsUnknown.searchOnline.vine.step6":
    "Try different spellings and orders of the first and last names",
  "resultsUnknown.searchOnline.vine.cta": "Open VINELink",
  "resultsUnknown.searchOnline.eoir.heading": "Check Immigration Court Records",
  "resultsUnknown.searchOnline.eoir.intro":
    "The EOIR Automated Case Information System (ACIS) is a search tool provided by the government. If the person has a court date, it shows the date and city. This can tell you what part of the country they are in. It does not show which jail they are in. If the person was moved, the court city may be out of date.",
  "resultsUnknown.searchOnline.eoir.cta": "Open EOIR ACIS",

  // Call Facilities tab
  "resultsUnknown.callFacilities.heading": "Call jails and detention centers",
  "resultsUnknown.callFacilities.holdRoom.badge": "Right after arrest",
  "resultsUnknown.callFacilities.holdRoom.body.prefix": "In this area,",
  "resultsUnknown.callFacilities.holdRoom.body.almostAll": "almost all",
  "resultsUnknown.callFacilities.holdRoom.body.middle":
    "people arrested by ICE are first taken to the",
  "resultsUnknown.callFacilities.holdRoom.body.suffix":
    ", and later taken to longer-term detention facilities and jails. Staff at hold rooms usually do not answer the phone.",
  "resultsUnknown.callFacilities.holdRoom.body.comma": ", the",
  "resultsUnknown.callFacilities.holdRoom.body.or": "or the",
  "resultsUnknown.callFacilities.holdRoom.modal.note": "Staff at hold rooms usually do not answer the phone.",
  "resultsUnknown.callFacilities.holdRoom.modal.caution.title":
    "Please be careful about going to a hold room or detention facility in person.",
  "resultsUnknown.callFacilities.holdRoom.modal.caution.body":
    "Showing up can put you or the person you're looking for at risk. Call first, and talk to a legal help organization before you go.",
  "resultsUnknown.callFacilities.noLocalArrests":
    "ICE records list no arrests in this area in the past year. This list is based on people arrested in nearby counties.",
  "resultsUnknown.callFacilities.showMore": "Show {n} more places",
  "resultsUnknown.callFacilities.callList.badge": "Starting about 10 hours after arrest",
  "resultsUnknown.callFacilities.callList.badge.noHoldRoom": "Starting soon after arrest",
  "resultsUnknown.callFacilities.callList.lead":
    "Call the places below in order, starting at the top. Keep going down the list until you find the person.",
  "resultsUnknown.callFacilities.callList.body":
    "Calling these places is a good option starting at about 10 hours. These are the best places to call between about 14 hours and 30 days after arrest. If you call sooner and don't find the person, they might still be in a hold room. Try again in a few hours.",
  "resultsUnknown.callFacilities.callList.body.noHoldRoom":
    "Calling these places is a good option starting soon after arrest. These are the best places to call in the first 30 days after arrest.",
  "resultsUnknown.callFacilities.accordion.title":
    "How to call a detention facility",
  "resultsUnknown.callFacilities.accordion.rights.1":
    "You have a right to ask about someone who is being detained.",
  "resultsUnknown.callFacilities.accordion.rights.2":
    "You do not have to give your name, immigration status, or any personal information.",
  "resultsUnknown.callFacilities.accordion.rights.3":
    "Staff may only speak English. If you can, ask someone who speaks English to call with you.",
  "resultsUnknown.callFacilities.accordion.whatToSay": "What to say:",
  "resultsUnknown.callFacilities.accordion.script":
    "“Hello. I am looking for someone ICE arrested. Can you check if they are at your facility? I have their name and date of birth.”",
  "resultsUnknown.callFacilities.accordion.tips.label": "Tips for the call:",
  "resultsUnknown.callFacilities.accordion.tips.1":
    "Have ready: their full name, date of birth, A-number (if you know it), and other ways their name might be spelled.",
  "resultsUnknown.callFacilities.accordion.tips.2":
    "If they are there, ask: How can I talk to them? How can I send money?",
  "resultsUnknown.callFacilities.accordion.tips.3":
    "If they are not there, ask: Were they here before? Where did they go?",
  "resultsUnknown.callFacilities.accordion.tips.4": "Staff may be busy. Stay calm and polite.",
  "resultsUnknown.callFacilities.accordion.noAnswer.title": "If there's no answer",
  "resultsUnknown.callFacilities.accordion.noAnswer.body":
    "Look for other phone numbers on the jail's website. Or call the next place on the list.",
  "resultsUnknown.callFacilities.noResults": "No facilities found for this area.",
  "resultsUnknown.callFacilities.notFound.title": "More than 30 days since the arrest?",
  "resultsUnknown.callFacilities.notFound.prefix":
    "The person may have been released, deported, or moved farther away. Keep calling down this list, and also try",
  "resultsUnknown.callFacilities.notFound.link": "Search Online",
  "resultsUnknown.callFacilities.notFound.suffix": ".",
  "resultsUnknown.callFacilities.found.title": "Found the person?",
  "resultsUnknown.callFacilities.found.link": "Select the facility name",
  "resultsUnknown.callFacilities.found.suffix": "to find legal help and other resources.",

  // Get Help tab
  "resultsUnknown.getHelp.heading": "Get help with your search",
  "resultsUnknown.getHelp.intro":
    "These organizations are near where the arrest happened. They may help you find the person. Some also give legal help.",
  "resultsUnknown.getHelp.badge": "Verified organizations · Free or low-cost services",
  "resultsUnknown.getHelp.noResults": "No organizations found for this area.",
  "resultsUnknown.getHelp.expect.title": "What to expect when you contact an organization",
  "resultsUnknown.getHelp.expect.p1.bold": "You may need to wait.",
  "resultsUnknown.getHelp.expect.p1.body":
    "Many organizations have limited hours and high demand. If you reach voicemail, leave a message and try another organization while you wait.",
  "resultsUnknown.getHelp.expect.p2.bold": "Confirm who you're speaking with.",
  "resultsUnknown.getHelp.expect.p2.body":
    "Before sharing details about yourself or your family, make sure you're speaking with a real organization. If something feels wrong, hang up.",
  "resultsUnknown.getHelp.expect.p3.bold": "Services are always free.",
  "resultsUnknown.getHelp.expect.p3.body":
    "You should never be asked for payment. Scammers sometimes pretend to be lawyers or immigration workers — if anyone asks for money, do not pay them.",

  // Modals
  "resultsUnknown.modal.aNumber.title": "What is an A-number?",
  "resultsUnknown.modal.aNumber.p1":
    "The A-number (Alien Registration Number) is a 9-digit number starting with “A” assigned by immigration.",
  "resultsUnknown.modal.aNumber.p2":
    "It may appear on any paperwork from ICE, USCIS, immigration court, or border patrol (like a Notice to Appear or I-862 form).",
  "resultsUnknown.modal.aNumber.fileNo": "FILE NO.",
  "resultsUnknown.modal.aNumber.noNumber": "Don't have an A-number?",
  "resultsUnknown.modal.aNumber.noNumberDesc":
    "You can still search using their full name, country of birth, and date of birth.",

  // Shared nav labels

  // Learn pages — bonds and habeas corpus
  "learn.back": "Back",

  "learn.bonds.title": "Immigration Bonds",
  "learn.bonds.p1":
    "When someone is detained by immigration officials, often the first legal step will be to determine if the person can request to be released from detention on an \"immigration bond.\"",
  "learn.bonds.p2":
    "Getting released on a bond can enable the person to return to their family or loved ones and can make it easier to access support and materials for a case in Immigration Court.",
  "learn.bonds.findHelp.prefix":
    "If you or someone you know has been detained, first try to",
  "learn.bonds.findHelp.link": "find an attorney or free legal aid organization",
  "learn.bonds.selfRep.intro":
    "If the person is forced to defend themself in Immigration Court without an attorney, this resource might be helpful.",
  "learn.bonds.guide.title": "Immigration Bond Guide",
  "learn.bonds.guide.desc":
    "– information about how to ask to be released on bond in Immigration Court",
  "learn.bonds.faq.title": "Immigration Court FAQ",
  "learn.bonds.faq.desc":
    "– information about what happens in Immigration Court and links to additional resources that might address other questions you have about your options",
  "learn.bonds.bailFund.intro":
    "If the person is granted bond but you need help paying it, national and local bail funds may be able to assist. These community organizations help people who cannot afford to pay the bond on their own.",
  "learn.bonds.bailFund.title": "The National Bail Fund Network",
  "learn.bonds.bailFund.desc":
    "has a full directory of community-led bail and bond funds that regularly post pretrial and immigration bail.",

  "learn.habeas.title": "Habeas Corpus",
  "learn.habeas.p1":
    "When someone is detained by immigration officials, it's possible that the person will not get a chance to ask for bond in Immigration Court, or that an Immigration Judge will not grant the person's request to be released on bond. This can happen for many reasons.",
  "learn.habeas.p2":
    "In certain cases, a person may request release from detention at a hearing before a different type of judge in a different type of court. This requires making a specific kind of legal request – known as a \"habeas petition\" – in a U.S. Federal District Court.",
  "learn.habeas.p3":
    "Habeas corpus is a legal process that allows detained individuals to challenge the legality of their detention in court. It ensures that no one can be held without legal justification.",
  "learn.habeas.findHelp.prefix":
    "It is important to get an attorney before submitting a habeas petition in Federal District Court, as the process can be complex. Use our legal aid help finder to",
  "learn.habeas.findHelp.link": "find an attorney or free legal aid organization",
  "learn.habeas.selfRep.intro":
    "If forced to submit a habeas petition without an attorney, the person will need information about the Detention Facility, the Federal District Court responsible for that location, and the ICE Field Office responsible for that location. Refer to this guide for more information:",
  "learn.habeas.guide.title": "Immigration Habeas Petition Guide",
  "learn.habeas.guide.desc":
    "– This guide provides information about some of the reasons immigrants in detention facilities submit habeas petitions to Federal District Courts",
  "learn.habeas.p5":
    "The Federal District Court responsible for the location where the person is detained provides forms for individuals who submit habeas petitions without an attorney and cannot afford the usual filing fees.",

  // Footer
  "footer.legal":
    "This site provides general information, not legal advice.",
  "footer.translation":
    "Translations on this site may not be perfect. If something doesn't make sense, try switching to English or get help in your language.",
  "footer.org": "Legal or community organization?",
  "footer.org.link": "Get listed here",
  "footer.copyright": "© 2026 Immigrant Justice Lab Michigan Immigrant Rights Center (MIRC)",
};
