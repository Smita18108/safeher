import { apiRequest } from "@/lib/api-client";
import { EmergencyContact } from "@/types/domain";

export type ContactInput = {
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
  priority?: number;
  canReceiveAlerts?: boolean;
};

export const contactService = {
  list() {
    return apiRequest<EmergencyContact[]>("/contacts");
  },

  create(input: ContactInput) {
    return apiRequest<EmergencyContact>("/contacts", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  update(contactId: string, input: Partial<ContactInput>) {
    return apiRequest<EmergencyContact>(`/contacts/${contactId}`, {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },

  remove(contactId: string) {
    return apiRequest<void>(`/contacts/${contactId}`, { method: "DELETE" });
  }
};
