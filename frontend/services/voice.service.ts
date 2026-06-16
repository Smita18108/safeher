import { apiRequest } from "@/lib/api-client";
import { VoicePhrase } from "@/types/domain";

export const voiceService = {
  list() {
    return apiRequest<VoicePhrase[]>("/voice-phrases");
  },

  create(phrase: string) {
    return apiRequest<VoicePhrase>("/voice-phrases", {
      method: "POST",
      body: JSON.stringify({ phrase, action: "start_alert", isEnabled: true })
    });
  },

  remove(phraseId: string) {
    return apiRequest<void>(`/voice-phrases/${phraseId}`, { method: "DELETE" });
  }
};
