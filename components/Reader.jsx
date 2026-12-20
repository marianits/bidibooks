import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ReactReader } from 'react-reader';
import { Button, Icon } from 'semantic-ui-react';

// A complete CFI points inside a chapter, e.g. epubcfi(/6/14[ch1]!/4/2/1:0).
// Anything else (old or corrupted data) would crash epub.js, so start at the beginning.
const isValidCfi = (cfi) => typeof cfi === 'string' && /^epubcfi\(\/\d+\/\d+.*!.*\)$/.test(cfi);

// ePub reader shared by the store and the admin preview.
// `onLocationChange` receives the reader position (an epubcfi string), at
// most once per second, so it can be saved without a request per page turn.
export default function Reader({ title, url, initialLocation = null, onLocationChange, backHref = '/miLibreria' }) {
  const [location, setLocation] = useState(isValidCfi(initialLocation) ? initialLocation : null);
  const [largeText, setLargeText] = useState(false);
  const rendition = useRef(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    rendition.current?.themes.fontSize(largeText ? '140%' : '100%');
  }, [largeText]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const locationChanged = (epubcfi) => {
    setLocation(epubcfi);
    if (!onLocationChange) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => onLocationChange(epubcfi), 1000);
  };

  return (
    <div className='reader'>
      <div className='reader-toolbar'>
        <Link href={backHref}>
          <Button basic icon labelPosition='left' size='small'>
            <Icon name='arrow left' />
            Volver
          </Button>
        </Link>
        <strong className='reader-title'>{title}</strong>
        <Button
          basic
          icon
          size='small'
          color='orange'
          title={largeText ? 'Texto normal' : 'Texto grande'}
          onClick={() => setLargeText(!largeText)}
        >
          <Icon name='font' size={largeText ? 'small' : 'large'} />
        </Button>
      </div>
      <div className='reader-book'>
        <div className='reader-frame'>
          <ReactReader
            title={title}
            location={location}
            locationChanged={locationChanged}
            url={url}
            getRendition={(_rendition) => {
              rendition.current = _rendition;
              _rendition.themes.fontSize(largeText ? '140%' : '100%');
            }}
          />
        </div>
      </div>
    </div>
  );
}
