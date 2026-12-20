import Image from 'next/image';
import { Segment } from 'semantic-ui-react';

// Centered card used by the sign-in and sign-up pages.
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className='auth-page'>
      <Segment className='auth-card' padded='very'>
        <div className='auth-card__head'>
          <Image alt='' src='/libro.png' width={48} height={48} />
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
        {footer && <div className='auth-card__footer'>{footer}</div>}
      </Segment>
    </div>
  );
}
