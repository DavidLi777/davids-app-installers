#!/usr/bin/env python3
# EP-AMSPELL: the EverProsperous websites are written in American English. Fix British spellings in visible text.
#   python3 amspell.py <file> [<file> ...]     (prints the number of changes per file)
import re, sys
WORDS = {"colour": "color", "colours": "colors", "coloured": "colored", "colouring": "coloring", "colourful": "colorful",
         "recolour": "recolor", "recolours": "recolors", "recoloured": "recolored", "recolouring": "recoloring",
         "centre": "center", "centres": "centers", "centred": "centered", "centring": "centering",
         "catalogue": "catalog", "catalogues": "catalogs", "behaviour": "behavior", "behaviours": "behaviors",
         "favourite": "favorite", "favourites": "favorites", "licence": "license", "licences": "licenses",
         "labour": "labor", "analyse": "analyze", "analysed": "analyzed", "analysing": "analyzing",
         "cheque": "check", "cheques": "checks", "travelled": "traveled", "travelling": "traveling", "modelled": "modeled",
         "modelling": "modeling", "programme": "program", "programmes": "programs", "honour": "honor", "neighbour": "neighbor",
         "neighbours": "neighbors", "flavour": "flavor", "flavours": "flavors", "endeavour": "endeavor", "humour": "humor",
         "fulfil": "fulfill", "enrol": "enroll", "enrolment": "enrollment", "instalment": "installment", "instalments": "installments",
         "defence": "defense", "offence": "offense", "practise": "practice", "metre": "meter", "metres": "meters",
         "litre": "liter", "litres": "liters", "aluminium": "aluminum", "grey": "gray", "greyed": "grayed", "jewellery": "jewelry",
         "judgement": "judgment", "ageing": "aging", "acknowledgement": "acknowledgment", "cosy": "cozy", "tyre": "tire", "tyres": "tires",
         "storey": "story", "catalogued": "cataloged", "labelled": "labeled", "labelling": "labeling",
         "cancelling": "canceling", "totalled": "totaled", "totalling": "totaling", "levelled": "leveled", "fuelled": "fueled",
         "emphasise": "emphasize", "emphasised": "emphasized"}
STEMS = ["organis", "customis", "personalis", "optimis", "recognis", "summaris", "prioritis", "categoris", "visualis", "authoris",
         "minimis", "maximis", "utilis", "realis", "finalis", "standardis", "synchronis", "apologis", "memoris", "normalis", "centralis",
         "initialis", "capitalis", "specialis", "familiaris", "itemis", "monetis", "stabilis", "sanitis", "criticis", "harmonis",
         "localis", "generalis", "digitis", "randomis", "characteris", "symbolis", "emphasis", "patronis", "subsidis", "legalis",
         "modernis", "hospitalis", "computeris", "mobilis", "incentivis", "energis", "fertilis", "sterilis", "neutralis", "materialis",
         "rationalis", "revolutionis", "socialis", "accessoris", "alphabetis", "amortis", "deputis", "maximis", "trivialis", "visualis"]
SUF = "e|es|ed|ing|ation|ations|er|ers|able"
def case(src, dst):
    if src.isupper(): return dst.upper()
    if src[:1].isupper(): return dst[:1].upper() + dst[1:]
    return dst
RX_W = re.compile(r"(?<![\w$.#/-])(" + "|".join(sorted(map(re.escape, WORDS), key=len, reverse=True)) + r")(?![\w$(=:-])", re.I)
RX_S = re.compile(r"(?<![\w$.#/-])((?:" + "|".join(sorted(set(STEMS), key=len, reverse=True)) + r"))(" + SUF + r")(?![\w$(=:-])", re.I)
def fix(t):
    n = [0]
    def w(m):
        n[0] += 1; return case(m.group(1), WORDS[m.group(1).lower()])
    def s(m):
        st = m.group(1); n[0] += 1
        return st[:-1] + ("Z" if st[-1].isupper() else "z") + m.group(2)
    t = RX_W.sub(w, t); t = RX_S.sub(s, t)
    return t, n[0]
if __name__ == "__main__":
    for f in sys.argv[1:]:
        try: t = open(f, encoding="utf-8").read()
        except Exception: continue
        t2, n = fix(t)
        if n:
            open(f, "w", encoding="utf-8").write(t2)
        print("AMSPELL", f, n)
