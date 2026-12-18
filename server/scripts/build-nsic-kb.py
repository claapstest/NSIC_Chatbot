import json
import os
import re

KB_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "knowledge-base",
)


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def categorize_scheme(url: str, name: str) -> str:
    u = url.lower()
    if any(k in u for k in ("rawmaterial", "awrt", "billdiscounting", "creditfacilitation", "imss")):
        return "Finance & Credit Support"
    if any(k in u for k in ("singlepoint", "infomadiary", "digitalservices", "aggregation", "marketingintelligence", "openspaces", "mescheme", "exhibition", "participation", "marketingfacilitation", "saarthi")):
        return "Marketing & Digital Support"
    if "nssh" in u:
        return "SC/ST Hub & Special Initiatives"
    if "international" in u:
        return "International Cooperation"
    return "MSME Support Schemes"


def clean_title(raw_title: str) -> str:
    parts = [p.strip() for p in raw_title.split("|")]
    return parts[0].split(" - NSIC")[0].strip()


def extract_location(name: str, text: str) -> str:
    for city in ("Okhla, New Delhi", "New Delhi", "Rajpura, Punjab", "Aligarh", "Hyderabad, Telangana", "Chennai", "Howrah, West Bengal", "Rajkot, Gujarat", "Faridabad"):
        if city.lower() in name.lower() or city.lower() in text[:400].lower():
            return city
    return "India"


def main():
    pages_path = os.path.join(KB_DIR, "nsic-pages.json")
    with open(pages_path, "r", encoding="utf-8") as f:
        pages = json.load(f)

    by_url = {p["url"]: p for p in pages}

    company = {
        "name": "National Small Industries Corporation Ltd. (NSIC)",
        "shortName": "NSIC",
        "cin": "U74140DL1955GOI002481",
        "certification": "ISO 9001:2015 certified Government of India Enterprise",
        "ministry": "Ministry of Micro, Small and Medium Enterprises (MSME), Government of India",
        "website": "https://www.nsic.co.in",
        "tagline": "To promote and support Micro, Small & Medium Enterprises (MSMEs) Sector",
        "mission": "To promote and support Micro, Small & Medium Enterprises (MSMEs) Sector by providing integrated support services encompassing Marketing, Technology, Finance and other services.",
        "servicesOffered": [
            "Single Point Registration Scheme (SPRS) for Government Purchases",
            "Raw Material Assistance (RMA) & Input Material Support Scheme (IMSS)",
            "Credit Facilitation Through Banks & Bill Discounting",
            "MSME Global Mart (B2B e-Marketing & ICT Digital Services)",
            "Skill Development, Entrepreneurship Orientation & Technology Incubation (NTSC / LBI)",
            "Material Testing Labs (NABL / BIS accredited)",
            "National SC-ST Hub (NSSH) & Exhibitions / International Cooperation"
        ],
        "portals": [
            {"name": "NSIC Official Website", "url": "https://www.nsic.co.in/"},
            {"name": "NSIC SPRS Online", "url": "https://www.nsicspronline.com/"},
            {"name": "MSME Global Mart", "url": "https://www.msmemart.com/"},
            {"name": "National SC-ST Hub", "url": "https://www.scsthub.in/"},
            {"name": "NSIC Venture Capital Fund Ltd. (NVCFL)", "url": "https://www.nvcfl.co.in/"},
            {"name": "Customer Lead / Show Interest Portal", "url": "https://custportal.nsic.co.in/Leads/Lead_Generation.aspx"}
        ],
        "contact": {
            "headOffice": "NSIC Bhawan, Okhla Industrial Estate, New Delhi - 110020, India",
            "phone": "+91-11-26926275, 26926370",
            "workingDays": "Monday to Friday",
            "workingHours": "9:30 AM to 6:00 PM",
            "officesDirectoryUrl": "https://www.nsic.co.in/Corporate/SearchBranch",
            "contactPageUrl": "https://www.nsic.co.in/Corporate/ContactUs"
        }
    }

    schemes = []
    centres = []

    for p in pages:
        if p["section"] == "Schemes":
            name = clean_title(p["title"])
            slug = slugify(p["url"].split("/")[-1])
            lines = [ln.strip() for ln in p["text"].split("\n") if ln.strip()]
            summary_lines = [
                ln for ln in lines
                if not any(noise in ln.lower() for noise in ("show your interest", "customer login", "fresh online", "renewal online"))
            ]
            summary = " ".join(summary_lines[:4])[:450]
            schemes.append({
                "id": slug,
                "name": name,
                "category": categorize_scheme(p["url"], name),
                "summary": summary,
                "text": p["text"],
                "tables": p.get("tables", []),
                "links": p.get("links", []),
                "url": p["url"],
            })
        elif p["section"] == "NTSC":
            name = clean_title(p["title"])
            slug = slugify(p["url"].split("/")[-1])
            lines = [ln.strip() for ln in p["text"].split("\n") if ln.strip()]
            summary = " ".join(lines[:4])[:450]
            centres.append({
                "id": slug,
                "name": name,
                "location": extract_location(name, p["text"]),
                "summary": summary,
                "text": p["text"],
                "tables": p.get("tables", []),
                "links": p.get("links", []),
                "url": p["url"],
            })

    faqs = [
        {
            "id": "what-is-nsic",
            "question": "What is NSIC and what does it do?",
            "answer": "National Small Industries Corporation (NSIC) is an ISO 9001:2015 certified Government of India Enterprise under the Ministry of Micro, Small and Medium Enterprises (MSME). It promotes and supports MSMEs through integrated services covering Marketing, Technology, Finance, Skill Development, and Government Purchase Registration (SPRS).",
            "url": "https://www.nsic.co.in/Corporate/AboutUs"
        },
        {
            "id": "what-is-sprs",
            "question": "What is the Single Point Registration Scheme (SPRS)?",
            "answer": "Under SPRS, NSIC enlists Micro & Small Enterprises (MSEs) for participation in Government Purchases under the Public Procurement Policy for MSEs Order 2012. Applications for Fresh and Renewal registration are processed online via https://www.nsicspronline.com/.",
            "url": "https://www.nsic.co.in/Schemes/SinglePointRegistration"
        },
        {
            "id": "raw-material-assistance",
            "question": "How does the Raw Material Assistance (RMA) scheme work?",
            "answer": "The Raw Material Assistance Scheme helps MSMEs by financing the purchase of both indigenous and imported raw materials against Bank Guarantee, with credit support up to 180 days, helping MSMEs avail economies of bulk purchase and cash discounts.",
            "url": "https://www.nsic.co.in/Schemes/RawMaterialAgainstBG"
        },
        {
            "id": "nsic-training-centres",
            "question": "Where are NSIC Technical Services Centres (NTSCs) located?",
            "answer": "NSIC operates Technical Services Centres (NTSCs) at Okhla (New Delhi), Rajpura (Punjab), Aligarh (UP), Hyderabad (Telangana), Chennai (Tamil Nadu), Howrah (West Bengal), Rajkot (Gujarat), and Neemka (Faridabad), offering industry-oriented skill training, technology incubation, and material testing labs.",
            "url": "https://www.nsic.co.in/NTSC/Index"
        },
        {
            "id": "nsic-contact",
            "question": "How can I contact NSIC Head Office?",
            "answer": "NSIC Head Office is located at NSIC Bhawan, Okhla Industrial Estate, New Delhi - 110020, India. Phone: +91-11-26926275, 26926370. Working hours: Monday to Friday, 9:30 AM to 6:00 PM.",
            "url": "https://www.nsic.co.in/Corporate/ContactUs"
        }
    ]

    with open(os.path.join(KB_DIR, "company.json"), "w", encoding="utf-8") as f:
        json.dump(company, f, ensure_ascii=False, indent=2)
    with open(os.path.join(KB_DIR, "schemes.json"), "w", encoding="utf-8") as f:
        json.dump(schemes, f, ensure_ascii=False, indent=2)
    with open(os.path.join(KB_DIR, "centres.json"), "w", encoding="utf-8") as f:
        json.dump(centres, f, ensure_ascii=False, indent=2)
    with open(os.path.join(KB_DIR, "faqs.json"), "w", encoding="utf-8") as f:
        json.dump(faqs, f, ensure_ascii=False, indent=2)

    print(f"Built KB: {len(schemes)} schemes, {len(centres)} centres, {len(faqs)} FAQs, {len(pages)} total pages")


if __name__ == "__main__":
    main()
