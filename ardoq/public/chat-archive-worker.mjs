import { chatOptions, openArchive, summarizeChat } from './chat-archive.mjs?v=10';

let chats;
self.onmessage = async ({ data: { request, file, index } }) => {
  try {
    if (file) {
      chats = await openArchive(file);
      self.postMessage({ request, choices: chatOptions(chats), report: summarizeChat(chats[0]) });
    } else {
      self.postMessage({ request, report: summarizeChat(chats?.[index]) });
    }
  } catch (error) {
    self.postMessage({ request, error: error.message });
  }
};
