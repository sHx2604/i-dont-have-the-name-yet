export const sanitizeAssistantOutput = (input: string): string => {
  let text = input;

  text = text.replace(/<think>[\s\S]*?<\/think>/gi, " ");
  text = text.replace(/<\/?think>/gi, " ");
  text = text.replace(/\/think[\s\S]*/gi, " ");

  return text.replace(/\s+/g, " ").trim();
};
