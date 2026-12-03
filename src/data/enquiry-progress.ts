export const enquiryOffers = ['tarot', 'golden-frequency', 'shop'] as const;
export type EnquiryOffer = typeof enquiryOffers[number];
export const enquiryChannels = ['form', 'zalo', 'phone', 'email'] as const;
export type EnquiryChannel = typeof enquiryChannels[number];
export const enquiryEventsApi = '/api/enquiry-events';
export const enquiryConfirmApi = '/api/confirm-enquiry';
export const enquiryConfirmPage = '/xac-nhan-lien-he/';

export function isEnquiryOffer(value: unknown): value is EnquiryOffer {
  return enquiryOffers.some(offer => offer === value);
}
