import { Icon } from 'semantic-ui-react';

// Large portrait image (author photo) with a neutral placeholder.
export default function InfoImage({ imageURL, alt = '' }) {
  if (!imageURL) {
    return (
      <div className='info-image info-image--empty' role='img' aria-label={alt}>
        <Icon name='user' size='huge' />
      </div>
    );
  }
  return <div className='info-image' role='img' aria-label={alt} style={{ backgroundImage: `url(${imageURL})` }} />;
}
