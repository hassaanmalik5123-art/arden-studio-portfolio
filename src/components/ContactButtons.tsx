import { consultationLink, hasBooking, hasEmail, hasWhatsApp, mailtoLink, whatsappLink } from '../config/site';
import { useSectionNav } from './Nav';
import { Button, MailIcon, WhatsAppIcon } from './primitives';

/**
 * Renders only the contact channels configured in src/config/site.ts.
 * "Book a consultation" uses the booking URL, else WhatsApp, else the inquiry form.
 */
export default function ContactButtons({ compact = false, showBook = true }: { compact?: boolean; showBook?: boolean }) {
  const go = useSectionNav();
  const book = consultationLink();
  return (
    <div className={`flex flex-wrap items-center ${compact ? 'gap-3' : 'gap-4'}`}>
      {showBook &&
        (book ? (
          <Button href={book} cursor="Book" icon={hasBooking() ? undefined : <WhatsAppIcon />}>
            Book a consultation
          </Button>
        ) : (
          <Button href={`${import.meta.env.BASE_URL}#contact`} onClick={go('contact')} cursor="Book">
            Book a consultation
          </Button>
        ))}
      {hasWhatsApp() && (
        <Button href={whatsappLink()} variant="ghost" icon={<WhatsAppIcon />}>
          WhatsApp
        </Button>
      )}
      {hasEmail() && (
        <Button href={mailtoLink()} variant="ghost" icon={<MailIcon />}>
          Email us
        </Button>
      )}
    </div>
  );
}
