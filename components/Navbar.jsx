import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { signIn, signOut, useSession } from 'next-auth/react';
import { Dropdown, Icon, Menu } from 'semantic-ui-react';

const STORE_LINKS = [
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/miLibreria', label: 'Mis libros', private: true },
];

const ADMIN_LINKS = [
  { href: '/admin/books', label: 'Libros' },
  { href: '/admin/generos', label: 'Géneros' },
  { href: '/admin/autores', label: 'Autores' },
  { href: '/catalogo', label: 'Ver tienda' },
];

function SearchForm() {
  const router = useRouter();
  const [text, setText] = useState('');

  // Keep the box in sync when arriving on a search result URL.
  useEffect(() => {
    if (router.pathname === '/busquedas') setText(router.query.selector || '');
  }, [router.pathname, router.query.selector]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    router.push({ pathname: '/busquedas', query: { selector: text.trim() } });
  };

  return (
    <form className='nav-search' role='search' onSubmit={handleSubmit}>
      <input
        type='search'
        aria-label='Buscar libros'
        placeholder='Título o autor…'
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type='submit' aria-label='Buscar'>
        <Icon name='search' fitted />
      </button>
    </form>
  );
}

export function Navbar() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const user = session?.user;
  const isAdmin = user?.role === 'admin';
  const links = (isAdmin ? ADMIN_LINKS : STORE_LINKS).filter((link) => !link.private || user);

  return (
    <Menu inverted stackable className={isAdmin ? 'site-nav site-nav--admin' : 'site-nav'}>
      <Link href={isAdmin ? '/admin/books' : '/catalogo'} legacyBehavior passHref>
        <Menu.Item as='a' header className='site-nav__brand'>
          <Image alt='' src='/libro.png' width={26} height={26} />
          <span>BidiBooks{isAdmin && ' · Admin'}</span>
        </Menu.Item>
      </Link>

      {links.map(({ href, label }) => (
        <Link key={href} href={href} legacyBehavior passHref>
          <Menu.Item as='a' active={router.pathname.startsWith(href)}>{label}</Menu.Item>
        </Link>
      ))}

      <Menu.Menu position='right'>
        {!isAdmin && (
          <Menu.Item>
            <SearchForm />
          </Menu.Item>
        )}

        {status !== 'loading' && !user && (
          <>
            <Menu.Item as='a' onClick={() => signIn()}>Iniciar sesión</Menu.Item>
            <Link href='/signup' legacyBehavior passHref>
              <Menu.Item as='a' active={router.pathname === '/signup'}>Crear cuenta</Menu.Item>
            </Link>
          </>
        )}

        {user && (
          <Dropdown
            item
            trigger={(
              <span className='site-nav__user'>
                <Image alt='' src='/youth.png' width={24} height={24} />
                {user.name || user.email}
              </span>
            )}
          >
            <Dropdown.Menu>
              {!isAdmin && (
                <Link href='/miLibreria' legacyBehavior passHref>
                  <Dropdown.Item as='a' icon='book' text='Mis libros' />
                </Link>
              )}
              <Dropdown.Item icon='sign out' text='Cerrar sesión' onClick={() => signOut({ callbackUrl: '/catalogo' })} />
            </Dropdown.Menu>
          </Dropdown>
        )}
      </Menu.Menu>
    </Menu>
  );
}
