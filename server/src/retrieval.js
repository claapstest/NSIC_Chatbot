function normalizeQuery(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyIntent(text) {
  const t = normalizeQuery(text);
  if (/(counsel|callback|call me|connect.*(?:officer|representative|advisor|team)|talk to.*(?:officer|representative|team|nsic)|enquiry|inquiry)/.test(t)) {
    return { intent: "counselling", confidence: 0.9 };
  }
  if (/\b(sprs|single point registration|gp certificate|government purchase|public procurement)\b/.test(t)) {
    return { intent: "sprs", confidence: 0.9 };
  }
  if (/\b(raw material|rma|imss|awrt|bill discounting|bank guarantee|credit facilitation|finance|loan)\b/.test(t)) {
    return { intent: "finance", confidence: 0.85 };
  }
  if (/\b(ntsc|training|skill|incubation|eop|entrepreneurship|testing lab|nabl|bis|okhla|rajpura|aligarh|hyderabad|chennai|howrah|rajkot|faridabad)\b/.test(t)) {
    return { intent: "training", confidence: 0.85 };
  }
  if (/\b(global mart|msmemart|e marketing|digital service|aggregation|exhibition|space|saarthi|marketing facilitation|marketing intelligence|international cooperation)\b/.test(t)) {
    return { intent: "marketing", confidence: 0.85 };
  }
  if (/\b(nssh|sc\s*(?:and|&|\/|-)?\s*st|scst|national\s+sc|scheduled\s+caste|scheduled\s+tribe)\b/.test(t)) {
    return { intent: "nssh", confidence: 0.85 };
  }
  if (/\b(tender|procurement|career|vacancy|vacancies)\b/.test(t)) {
    return { intent: "tenders", confidence: 0.8 };
  }
  if (/\b(office|branch|contact|head office|address|phone|who is who|board|cmd|grievance|rti|about nsic)\b/.test(t)) {
    return { intent: "corporate", confidence: 0.8 };
  }
  if (/\b(schemes?|schemas?|service|services|msme|mse|nsic)\b/.test(t)) {
    return { intent: "schemes", confidence: 0.75 };
  }
  return { intent: "general", confidence: 0.4 };
}

module.exports = { classifyIntent, normalizeQuery };
