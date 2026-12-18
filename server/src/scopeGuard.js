const COMPANY_QUERY =
  /\bnsic\b|\bnational\s+small\s+industries\b|\babout\s+(?:the\s+)?(?:company|corporation|portal|website|nsic)\b|\bcontact\b|\bhead\s+office\b|\bphone\s+number\b|\bworking\s+hours\b|\bboard\s+of\s+directors\b|\bcmd\b|\bwho(?:'s|\s+is)\s+who\b|\brti\b|\bgrievance\b|\bquality\s+policy\b|\bannual\s+report\b|\bcsr\b|\bpolicies\b/i;

const NSIC_QUERY =
  /\bmsme\b|\bmse\b|\bscheme\b|\bschemes\b|\bsprs\b|\bsingle\s+point\s+registration\b|\bgp\s+certificate\b|\bgovernment\s+purchase\b|\bpublic\s+procurement\b|\braw\s+material\b|\brma\b|\bimss\b|\bawrt\b|\bbill\s+discounting\b|\bbank\s+guarantee\b|\bcredit\s+facilitation\b|\bfinanc\w*\b|\bglobal\s+mart\b|\bmsmemart\b|\binfomedi?ary\b|\bdigital\s+service\b|\baggregation\b|\bexhibition\b|\bspace\s+marketing\b|\bmachines?\b|\bequipments?\b|\bmarketing\b|\bsaarthi\b|\bnssh\b|\bsc[\s/-]*st\b|\binternational\s+cooperation\b|\bntsc\b|\btraining\b|\bskill\b|\bincubation\b|\beop\b|\bentrepreneur\w*\b|\btesting\s+lab\b|\bnabl\b|\bbis\b|\bokhla\b|\brajpura\b|\baligarh\b|\bhyderabad\b|\bchennai\b|\bhowrah\b|\brajkot\b|\bfaridabad\b|\btender\b|\bcareer\b|\bvacanc\w*\b|\boffice\b|\bbranch\b|\bproject\s+profile\b|\bstudy\s+report\b|\bgst\b|\bnewsletter\b|\bapply\b|\beligib\w*\b|\bfee\b|\bfees\b|\bregistration\b|\bportal\b|\bcallback\b|\bhelpdesk\b|\benquiry\b|\binquiry\b/i;

const UNSUPPORTED_REQUEST =
  /\b(?:translate|code|recipe|poem|joke|fiction|roleplay|pretend)\b|\b(?:write|compose)\s+(?:a\s+)?(?:story|poem|joke|song|recipe)\b/i;

const FOLLOWUP_RE =
  /\b(it|its|this|that|they|their|them|there|the same|this one|that one|these|those|the scheme|the service|the centre|the center|the office)\b/i;

const INDIC_SCRIPT_RE = /[\u0900-\u0D7F]/;

function decideQuestionScope(message, intent, knowledgeContext, history) {
  const text = String(message || "");
  if (UNSUPPORTED_REQUEST.test(text)) return "out-of-scope";
  if (COMPANY_QUERY.test(text)) return "company";
  if (INDIC_SCRIPT_RE.test(text)) {
    return String(knowledgeContext || "").trim() ? "knowledge" : "company";
  }

  const supportedIntent = intent && intent !== "general";
  if (supportedIntent || NSIC_QUERY.test(text)) {
    if (!String(knowledgeContext || "").trim()) return "no-source";
    return "knowledge";
  }

  if (FOLLOWUP_RE.test(text) && history && history.length > 0) {
    const recentNsic = history
      .slice(-4)
      .some((msg) => NSIC_QUERY.test(msg.content) || COMPANY_QUERY.test(msg.content));
    if (recentNsic) {
      if (!String(knowledgeContext || "").trim()) return "no-source";
      return "knowledge";
    }
  }

  if (/\b(where|what|how|when|which|who|does|do|is|are|can)\b/i.test(text) && history && history.length > 0) {
    const recentNsic = history
      .slice(-4)
      .some((msg) => NSIC_QUERY.test(msg.content) || COMPANY_QUERY.test(msg.content));
    if (recentNsic && String(knowledgeContext || "").trim()) {
      return "knowledge";
    }
  }

  return "out-of-scope";
}

module.exports = { decideQuestionScope };
