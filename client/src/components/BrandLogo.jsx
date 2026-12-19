import { useSite } from '../context/SiteContext.jsx';

/** The standard logo, kept in client/public/images. A logo uploaded in Admin → Settings replaces it. */
export const DEFAULT_LOGO = '/images/logo.png';

export default function BrandLogo({ className = 'h-9 w-9', alt = '' }) {
  const { settings } = useSite();
  return <img src={settings?.logoUrl || DEFAULT_LOGO} alt={alt} className={`shrink-0 object-contain ${className}`} />;
}
