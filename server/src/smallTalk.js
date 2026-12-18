function getSmallTalkReply(message) {
  const text = String(message || "")
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");

  if (/^(hi|hello|hey|hiya|good morning|good afternoon|good evening)( there)?$/.test(text)) {
    return "Hi! Welcome to NSIC. How can I help you today?";
  }
  if (/^(how are you|how's it going|how are things)$/.test(text)) {
    return "I’m doing well, thanks for asking. What would you like to know about NSIC?";
  }
  if (/^(thanks|thank you|thx|appreciate it)$/.test(text)) {
    return "You’re welcome! Let me know if you have another question about NSIC.";
  }
  if (/^(who are you|what are you)$/.test(text)) {
    return "I’m NSIC AI Assistant. I can help you with NSIC schemes, Single Point Registration (SPRS), Raw Material Assistance, MSME Global Mart, NTSC skill training, and office contact details.";
  }
  if (/^(what can you do|how can you help|help)$/.test(text)) {
    return "I can help you explore NSIC's MSME support schemes, SPRS registration, finance and raw material assistance, marketing & digital services, NTSC training centres, tenders, and office contacts. What are you looking for?";
  }

  return "";
}

module.exports = { getSmallTalkReply };
