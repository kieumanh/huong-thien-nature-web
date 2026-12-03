import { enquiryEventsApi, isEnquiryOffer, type EnquiryChannel, type EnquiryOffer } from '../data/enquiry-progress';

function send(offer: EnquiryOffer, step: 'view' | 'channel', channel?: EnquiryChannel) {
  void fetch(enquiryEventsApi, {
    method: 'POST', keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ offer, step, channel }),
  }).catch(() => { /* An unavailable counter has no effect on navigation. */ });
}

const page = document.querySelector<HTMLElement>('main[data-enquiry-offer]');
const contact = document.querySelector<HTMLElement>('[data-enquiry-contact]');
const offer = page?.dataset.enquiryOffer;
if (isEnquiryOffer(offer)) send(offer, 'view');

if (page || contact) {
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link) return;
    const source = link.closest<HTMLElement>('[data-enquiry-offer]')?.dataset.enquiryOffer
      ?? (contact?.contains(link) ? contact.querySelector<HTMLSelectElement>('#interest')?.value : undefined);
    if (!isEnquiryOffer(source)) return;
    const url = new URL(link.href);
    const channel = url.hostname === 'zalo.me' ? 'zalo'
      : url.protocol === 'tel:' ? 'phone'
      : url.protocol === 'mailto:' ? 'email'
      : url.origin === location.origin && (/^\/(vi\/lien-he|en\/contact)\/$/.test(url.pathname) || url.hash === '#quote') ? 'form'
      : null;
    if (channel) send(source, 'channel', channel);
  });
}
