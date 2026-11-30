// Jasmine's contact card (/contact), laid out like her Blinq card, and the contact file its "Save Contact"
// button downloads. Change a detail here and both update.

export const contactCard = {
  firstName: "Jasmine",
  middleInitial: "T.",
  lastName: "Brown",
  title: "Hard Money Lender",
  company: "Conventus",
  email: { address: "jbrown@cvlending.com", caption: "Email me" },
  phone: { display: "(404) 383-5256", dial: "+14043835256", caption: "Text Me" },
  instagram: { url: "https://www.instagram.com/heyjasminebrown", text: "Connect on Instagram" },
  linkedin: { url: "https://www.linkedin.com/in/heyjasminebrown", text: "Connect on LinkedIn" },
  website: { url: "https://heyjasminebrown.com", text: "See my loan products and more" },
};

export const fullName = `${contactCard.firstName} ${contactCard.middleInitial} ${contactCard.lastName}`;
