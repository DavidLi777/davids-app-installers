# Original sites: they already have a headline, feature points, savings calculator and FAQ.
# Only the missing "How it works" strip is added, under their headline.
from content_a import S, A
O = {"head": 0, "why": 0, "calc": 0, "faq": 0, "after": "hero"}
S(3, "EverProsperous Business Card Studios", "", "", [],
  [["Build your card", "Add your name, title, photo and contact details and see it live."],
   ["Share it", "Print the QR code or send the link; people save you to their contacts in one tap."],
   ["Add your team", "Invite staff or import a spreadsheet, all under your company look."]], [], show=O)
S(7, "EverProsperous Quotes", "", "", [],
  [["Build the quote", "Add your services, prices and optional extras or Good/Better/Best packages."],
   ["Send one link", "Your client opens it, picks the options they want and sees the total change."],
   ["Get approved and paid", "The client approves online and you get the signed quote."]], [], show=O)
S(11, "EverProsperous Price Menu Studios", "", "", [],
  [["Add your services", "List treatments or services with prices, times and categories."],
   ["Choose a look", "Pick a layout and your brand color."],
   ["Share it everywhere", "Add the button to your website, print counter cards or share the link."]], [], show=O)
S(12, "EverProsperous Agendas", "", "", [],
  [["Plan the meeting", "Add topics with a time limit and an owner for each."],
   ["Run it live", "Keep time on screen and note decisions and tasks as you go."],
   ["Send the summary", "Email the decisions and who-does-what in one click."]], [], show=O)
S(15, "EverProsperous Holidays", "", "", [],
  [["Add your team", "Enter staff and their days off allowed."],
   ["Book time off", "Add requests and company holidays to the shared board."],
   ["Plan cover", "See who's away and who's covering before you approve."]], [], show=O)
