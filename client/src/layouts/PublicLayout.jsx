import TopBar from '../components/public/TopBar';
import HeaderNav from '../components/public/HeaderNav';
import Footer from '../components/public/Footer';
import RegisterModal from '../components/public/RegisterModal';
import ChatWidget from '../components/public/ChatWidget';

export default function PublicLayout({
  children,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  isRegisterOpen,
  onOpenRegister,
  onCloseRegister,
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      <TopBar />
      <HeaderNav
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onSearchSubmit={onSearchSubmit}
        onOpenRegister={onOpenRegister}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <RegisterModal isOpen={isRegisterOpen} onClose={onCloseRegister} />
      <ChatWidget onOpenRegister={onOpenRegister} />
    </div>
  );
}