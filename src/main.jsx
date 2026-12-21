import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const KEY = 'seex-new-gallery-v1';
const albumSeed = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'nature', ar: 'طبيعة', en: 'Nature' },
  { id: 'cars', ar: 'سيارات', en: 'Cars' },
  { id: 'wallpapers', ar: 'خلفيات', en: 'Wallpapers' },
  { id: 'space', ar: 'الفضاء والنجوم', en: 'Space' },
];

function createArtwork(title, accent, secondAccent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#101311"/><stop offset="1" stop-color="#29251d"/>
      </linearGradient>
      <radialGradient id="glow">
        <stop stop-color="${accent}" stop-opacity=".72"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="horizon" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="${accent}" stop-opacity=".5"/><stop offset="1" stop-color="${secondAccent}" stop-opacity=".08"/>
      </linearGradient>
    </defs>
    <rect width="900" height="1100" fill="url(#background)"/>
    <ellipse cx="470" cy="480" rx="440" ry="420" fill="url(#glow)"/>
    <path d="M0 760 Q230 560 440 760 T900 690 V1100 H0Z" fill="url(#horizon)"/>
    <path d="M0 890 Q210 740 420 900 T900 810 V1100 H0Z" fill="#10110f" fill-opacity=".72"/>
    <circle cx="640" cy="330" r="118" fill="${secondAccent}" fill-opacity=".22"/>
    <circle cx="640" cy="330" r="62" fill="${accent}" fill-opacity=".34"/>
    <rect x="34" y="34" width="832" height="1032" rx="8" fill="none" stroke="#d4b775" stroke-opacity=".33"/>
    <text x="74" y="950" fill="#f3e5c4" font-family="sans-serif" font-size="25" letter-spacing="8">${title}</text>
    <text x="76" y="990" fill="#d0c8b7" fill-opacity=".62" font-family="sans-serif" font-size="12" letter-spacing="5">SEEX NEW · VISUAL ARCHIVE</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const seedPhotos = [
  { id: 'p1', titleAr: 'أفق ذهبي عند الغروب', titleEn: 'Golden Horizon', album: 'nature', image: createArtwork('GOLDEN HORIZON', '#b48c49', '#d2bc88') },
  { id: 'p2', titleAr: 'رحلة إلى المجهول', titleEn: 'Into the Wild', album: 'nature', image: createArtwork('INTO THE WILD', '#6d806b', '#a8ad7b') },
  { id: 'p3', titleAr: 'أناقة على الطريق', titleEn: 'The Open Road', album: 'cars', image: createArtwork('THE OPEN ROAD', '#8e6744', '#d09b52') },
  { id: 'p4', titleAr: 'ضوء المدينة', titleEn: 'City Lights', album: 'cars', image: createArtwork('CITY LIGHTS', '#64788b', '#d6a960') },
  { id: 'p5', titleAr: 'مساحة من الهدوء', titleEn: 'Quiet Space', album: 'wallpapers', image: createArtwork('QUIET SPACE', '#8f7657', '#bdae8f') },
  { id: 'p6', titleAr: 'ليلة مرصعة بالنجوم', titleEn: 'Starry Night', album: 'space', image: createArtwork('STARRY NIGHT', '#69638d', '#b49868') },
];

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.photos)) return saved;
  } catch {
    // Invalid browser storage should not prevent the gallery from loading.
  }
  return { photos: seedPhotos, albums: albumSeed, messages: [], contacts: [] };
}

function Icon({ children }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function App() {
  const [saved, setSaved] = useState(readSaved);
  const [language, setLanguage] = useState('ar');
  const [page, setPage] = useState('gallery');
  const [album, setAlbum] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [sharePin, setSharePin] = useState('2026');
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState('partner');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  const [notice, setNotice] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [menuOpen, setMenuOpen] = useState(false);
  const uploadRef = useRef(null);

  const isAr = language === 'ar';
  const t = (ar, en) => (isAr ? ar : en);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved));
  }, [saved]);

  const visiblePhotos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return saved.photos.filter((photo) => {
      if (album !== 'all' && photo.album !== album) return false;
      if (!query) return true;
      const matchingAlbum = saved.albums.find((item) => item.id === photo.album);
      return `${photo.titleAr} ${photo.titleEn} ${matchingAlbum?.ar || ''} ${matchingAlbum?.en || ''}`.toLocaleLowerCase().includes(query);
    });
  }, [album, saved, search]);

  const go = (nextPage) => {
    setPage(nextPage);
    setMenuOpen(false);
    setSelected(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const downloadPhoto = (photo) => {
    const link = document.createElement('a');
    link.href = photo.image;
    link.download = `${photo.titleEn || 'seex-photo'}.jpg`;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.click();
  };

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/'));
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const newPhoto = {
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          titleAr: file.name.replace(/\.[^.]+$/, ''),
          titleEn: file.name.replace(/\.[^.]+$/, ''),
          album: album === 'all' ? 'nature' : album,
          image: reader.result,
        };
        setSaved((current) => ({ ...current, photos: [newPhoto, ...current.photos] }));
        setNotice(t('تمت إضافة الصورة إلى المعرض', 'Photo added to the gallery'));
        window.setTimeout(() => setNotice(''), 2600);
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  };

  const submitPin = (event) => {
    event.preventDefault();
    if (pinInput.trim() === sharePin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError(t('رمز الدخول غير صحيح.', 'That access code is not correct.'));
    }
  };

  const sendMessage = (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    setSaved((current) => ({
      ...current,
      messages: [...current.messages, { id: Date.now(), role, text: message.trim(), date: new Date().toISOString() }],
    }));
    setMessage('');
  };

  const copyInvite = async () => {
    const link = `${window.location.origin}${window.location.pathname}#share?pin=${sharePin}`;
    try {
      await navigator.clipboard.writeText(link);
      setNotice(t('تم نسخ رابط الدعوة', 'Invite link copied'));
    } catch {
      setNotice(link);
    }
    window.setTimeout(() => setNotice(''), 3500);
  };

  const submitContact = (event) => {
    event.preventDefault();
    setSaved((current) => ({ ...current, contacts: [...current.contacts, { ...contact, date: new Date().toISOString() }] }));
    setContact({ name: '', email: '', message: '' });
    setNotice(t('شكراً لك، تم استلام رسالتك.', 'Thanks — your message has been received.'));
    window.setTimeout(() => setNotice(''), 3000);
  };

  const loginAdmin = (event) => {
    event.preventDefault();
    if (adminPass === 'seex2026') {
      setAdminOpen(true);
      setAdminError('');
      setAdminPass('');
    } else {
      setAdminError(t('كلمة المرور غير صحيحة.', 'Incorrect password.'));
    }
  };

  const deletePhoto = (id) => {
    setSaved((current) => ({ ...current, photos: current.photos.filter((photo) => photo.id !== id) }));
  };

  return (
    <div className="app-shell" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="topbar">
        <div className="nav-wrap">
          <button className="brand" onClick={() => go('gallery')} aria-label="SEEX NEW home">
            <span className="brand-mark"><Icon>✳</Icon></span>
            <span><b>SEEX <i>NEW</i></b><small>{t('معرض الصور', 'VISUAL GALLERY')}</small></span>
          </button>
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? '×' : '☰'}</button>
          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            <button className={page === 'gallery' ? 'nav-active' : ''} onClick={() => go('gallery')}>{t('المعرض', 'Gallery')}</button>
            <button className={page === 'share' ? 'nav-active' : ''} onClick={() => go('share')}>{t('شارك محتواك', 'Share content')}</button>
            <button className={page === 'contact' ? 'nav-active' : ''} onClick={() => go('contact')}>{t('تواصل معنا', 'Contact')}</button>
          </nav>
          <div className="nav-actions">
            <button className="lang-toggle" onClick={() => setLanguage(isAr ? 'en' : 'ar')}><Icon>◎</Icon> {isAr ? 'EN' : 'عربي'}</button>
            <button className="admin-toggle" onClick={() => { go('admin'); setAdminOpen(false); }}>{t('الإدارة', 'Admin')} <span>↗</span></button>
          </div>
        </div>
      </header>

      <main>
        {page === 'gallery' && (
          <>
            <section className="intro">
              <div className="eyebrow"><span /> {t('مختاراتنا البصرية', 'A CURATED VISUAL COLLECTION')}</div>
              <h1>{t('صور تحكي', 'Stories in')} <em>{t('أكثر.', 'every frame.')}</em></h1>
              <p>{t('مجموعة مختارة من اللحظات والتفاصيل، صُممت لتلهمك.', 'A considered collection of moments and details, made to inspire.')}</p>
              <div className="intro-bottom">
                <span>{String(visiblePhotos.length).padStart(2, '0')} {t('صورة', 'PHOTOGRAPHS')}</span>
                <span className="intro-line" />
                <span>{t('ليبيا · منذ ٢٠٢٤', 'LIBYA · EST. 2024')}</span>
              </div>
            </section>

            <section className="gallery-section">
              <div className="gallery-controls">
                <div className="album-tabs">
                  {saved.albums.map((item) => (
                    <button key={item.id} className={album === item.id ? 'album-active' : ''} onClick={() => setAlbum(item.id)}>
                      {t(item.ar, item.en)}
                    </button>
                  ))}
                </div>
                <label className="search-box">
                  <Icon>⌕</Icon>
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('ابحث في الصور', 'Search the collection')} />
                  <kbd>⌘ K</kbd>
                </label>
              </div>

              {visiblePhotos.length ? (
                <div className="photo-grid">
                  {visiblePhotos.map((photo, index) => (
                    <article key={photo.id} className={`photo-card photo-card-${index % 6}`}>
                      <button className="photo-open" onClick={() => setSelected(photo)} aria-label={photo.titleEn}>
                        <img src={photo.image} alt={t(photo.titleAr, photo.titleEn)} loading="lazy" />
                        <span className="photo-overlay"><span>{t('عرض الصورة', 'VIEW IMAGE')} <b>↗</b></span></span>
                      </button>
                      <div className="photo-caption">
                        <div><h2>{t(photo.titleAr, photo.titleEn)}</h2><p>{t(saved.albums.find((item) => item.id === photo.album)?.ar || 'معرض', saved.albums.find((item) => item.id === photo.album)?.en || 'Gallery')}</p></div>
                        <button className="download-button" onClick={() => downloadPhoto(photo)} aria-label={t('تنزيل الصورة', 'Download image')}>↓</button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-state">{t('لا توجد صور مطابقة.', 'No images match your search.')}</div>}
            </section>
          </>
        )}

        {page === 'share' && (
          <section className="subpage share-page">
            <div className="subpage-heading"><div className="eyebrow"><span /> PRIVATE ROOM</div><h1>{t('شارك محتواك', 'Share your')} <em>{t('مساحتك.', 'space.')}</em></h1><p>{t('مساحة خاصة لمشاركة الأفكار والصور مع فريقك.', 'A private space to share thoughts and images with your team.')}</p></div>
            {!unlocked ? (
              <form className="unlock-card" onSubmit={submitPin}>
                <div className="lock-icon">⌑</div><h2>{t('هذه المساحة خاصة', 'This space is private')}</h2><p>{t('أدخل رمز الوصول للمتابعة.', 'Enter your access code to continue.')}</p>
                <input type="password" value={pinInput} onChange={(event) => setPinInput(event.target.value)} placeholder={t('رمز الوصول', 'Access code')} aria-label={t('رمز الوصول', 'Access code')} />
                {pinError && <p className="form-error">{pinError}</p>}
                <button className="button-gold">{t('دخول الغرفة', 'Enter private room')} <span>→</span></button>
                <small>{t('للتجربة: 2026', 'Demo code: 2026')}</small>
              </form>
            ) : (
              <div className="chat-card">
                <div className="chat-header"><div><span className="online-dot" /><b>{t('غرفة المشاركة', 'Private room')}</b><small>{t('مشفرة برمز الدعوة', 'Access-code protected')}</small></div>
                  <div className="chat-tools"><button onClick={copyInvite}>{t('نسخ الدعوة', 'Copy invite')} ↗</button><button onClick={() => { setSharePin(String(Math.floor(1000 + Math.random() * 9000))); setUnlocked(false); setNotice(t('تم تغيير الرمز', 'Access code changed')); }}>{t('تغيير الرمز', 'Rotate code')}</button></div>
                </div>
                <div className="messages">
                  {saved.messages.length === 0 && <div className="empty-chat">{t('ابدأ المحادثة بمشاركة فكرة أو صورة.', 'Start the conversation with a thought or image.')}</div>}
                  {saved.messages.map((item) => <div key={item.id} className={`message ${item.role === 'owner' ? 'message-owner' : ''}`}><small>{item.role === 'owner' ? t('المالك', 'Owner') : t('المشارك', 'Partner')}</small><p>{item.text}</p></div>)}
                </div>
                <form className="message-form" onSubmit={sendMessage}><select value={role} onChange={(event) => setRole(event.target.value)} aria-label={t('صفة المرسل', 'Sender role')}><option value="partner">{t('المشارك', 'Partner')}</option><option value="owner">{t('المالك', 'Owner')}</option></select><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={t('اكتب رسالتك هنا...', 'Write a message...')} /><button className="send-button" aria-label={t('إرسال', 'Send')}>↑</button></form>
              </div>
            )}
          </section>
        )}

        {page === 'contact' && (
          <section className="subpage contact-page">
            <div className="subpage-heading"><div className="eyebrow"><span /> LET’S CONNECT</div><h1>{t('لديك فكرة؟', 'Have an idea?')} <em>{t('نحن نصغي.', 'We’re listening.')}</em></h1><p>{t('أرسل لنا رسالة وسنعود إليك قريباً.', 'Send us a note and we’ll get back to you soon.')}</p></div>
            <div className="contact-layout"><div className="contact-aside"><span className="aside-number">01 — 03</span><h2>{t('لنصنع شيئاً جميلاً معاً.', 'Let’s make something beautiful together.')}</h2><p>{t('نرحب بالتعاون والاستفسارات ومشاركة الأفكار.', 'For collaborations, enquiries, or just to say hello.')}</p><a href="mailto:contact@seexnew.example">contact@seexnew.example <span>↗</span></a><span className="location">{t('ليبيا', 'Libya')} · 32°53′N 13°11′E</span></div>
              <form className="contact-form" onSubmit={submitContact}><label>{t('الاسم', 'YOUR NAME')}<input required value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} placeholder={t('كيف نناديك؟', 'What should we call you?')} /></label><label>{t('البريد الإلكتروني', 'EMAIL ADDRESS')}<input required type="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} placeholder="you@example.com" /></label><label>{t('رسالتك', 'YOUR MESSAGE')}<textarea required rows="4" value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} placeholder={t('أخبرنا قليلاً عن فكرتك...', 'Tell us a little about your idea...')} /></label><button className="button-gold">{t('إرسال الرسالة', 'Send your message')} <span>→</span></button></form>
            </div>
          </section>
        )}

        {page === 'admin' && (
          <section className="subpage admin-page">
            <div className="subpage-heading"><div className="eyebrow"><span /> STUDIO ACCESS</div><h1>{t('لوحة', 'Studio')} <em>{t('الإدارة.', 'admin.')}</em></h1><p>{t('إدارة الصور ومحتوى المعرض.', 'Manage the gallery and its content.')}</p></div>
            {!adminOpen ? <form className="unlock-card" onSubmit={loginAdmin}><div className="lock-icon">⌑</div><h2>{t('تسجيل الدخول', 'Admin sign in')}</h2><p>{t('أدخل كلمة المرور لفتح لوحة الإدارة.', 'Enter the password to access studio tools.')}</p><input type="password" value={adminPass} onChange={(event) => setAdminPass(event.target.value)} placeholder={t('كلمة المرور', 'Password')} aria-label={t('كلمة المرور', 'Password')} />{adminError && <p className="form-error">{adminError}</p>}<button className="button-gold">{t('دخول', 'Sign in')} <span>→</span></button><small>{t('للتجربة: seex2026', 'Demo password: seex2026')}</small></form> : <div className="admin-panel"><div className="admin-panel-head"><div><h2>{t('مكتبة الصور', 'Photo library')}</h2><p>{saved.photos.length} {t('صورة في المعرض', 'photos in the gallery')}</p></div><button className="button-gold" onClick={() => uploadRef.current?.click()}><span>＋</span> {t('إضافة صور', 'Add photos')}</button><input ref={uploadRef} type="file" accept="image/*" multiple hidden onChange={handleUpload} /></div><div className="admin-list">{saved.photos.map((photo) => <div className="admin-row" key={photo.id}><img src={photo.image} alt="" /><span>{t(photo.titleAr, photo.titleEn)}</span><button onClick={() => deletePhoto(photo.id)} aria-label={t('حذف الصورة', 'Delete image')}>×</button></div>)}</div></div>}
          </section>
        )}
      </main>

      <footer className="footer"><div className="footer-top"><a className="footer-brand" href="#" onClick={(event) => { event.preventDefault(); go('gallery'); }}>SEEX <i>NEW</i></a><span>{t('مساحة للرؤية والإبداع.', 'A space for vision and creativity.')}</span><button onClick={() => go('gallery')}>{t('العودة للأعلى', 'BACK TO TOP')} ↑</button></div><div className="footer-bottom"><span>© 2025 SEEX NEW. {t('جميع الحقوق محفوظة.', 'ALL RIGHTS RESERVED.')}</span><span>{t('صُنع بعناية في ليبيا', 'MADE WITH CARE IN LIBYA')} <b>✳</b></span></div></footer>

      {notice && <div className="toast" role="status">{notice}</div>}
      {selected && <div className="lightbox" role="dialog" aria-modal="true" aria-label={t(selected.titleAr, selected.titleEn)} onClick={() => setSelected(null)}><button className="lightbox-close" onClick={() => setSelected(null)} aria-label={t('إغلاق', 'Close')}>×</button><img src={selected.image} alt={t(selected.titleAr, selected.titleEn)} onClick={(event) => event.stopPropagation()} /><div className="lightbox-caption"><span>{t(selected.titleAr, selected.titleEn)}</span><button onClick={() => downloadPhoto(selected)}>{t('تنزيل', 'Download')} ↓</button></div></div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
