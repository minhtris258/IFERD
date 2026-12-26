import { useEffect, useState } from 'react';
import PublicLayout from '../../layouts/PublicLayout';
import HeroSlider from '../../components/public/HeroSlider';
import NewsTicker from '../../components/public/NewsTicker';
import NewsSection from '../../components/public/NewsSection';
import FieldsSection from '../../components/public/FieldsSection';
import ServicesSection from '../../components/public/ServicesSection';
import UnitsSection from '../../components/public/UnitsSection';
import TrainingSection from '../../components/public/TrainingSection';
import LmsSection from '../../components/public/LmsSection';
import CooperationSection from '../../components/public/CooperationSection';
import ContactSection from '../../components/public/ContactSection';
import { iferdApi } from '../../api/iferdClient';

export default function Home() {
  const [departments, setDepartments] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      iferdApi.getDepartments().catch(() => ({ data: [] })),
      iferdApi.getAdminPosts('status=published&limit=3').catch(() => ({ data: [] })),
    ]).then(([deptRes, postRes]) => {
      if (!active) return;
      setDepartments(deptRes.data || []);
      setPosts(postRes.data || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    iferdApi
      .getAdminPosts(`status=published&q=${encodeURIComponent(searchQuery.trim())}`)
      .then((res) => setPosts(res.data || []))
      .catch(() => {});
  };

  return (
    <PublicLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={handleSearchSubmit}
      isRegisterOpen={isRegisterOpen}
      onOpenRegister={() => setIsRegisterOpen(true)}
      onCloseRegister={() => setIsRegisterOpen(false)}
    >
      <HeroSlider onOpenRegister={() => setIsRegisterOpen(true)} />
      <NewsTicker />
      <NewsSection posts={posts} loading={loading} />
      <FieldsSection />
      <ServicesSection />
      <UnitsSection departments={departments} />
      <TrainingSection onOpenRegister={() => setIsRegisterOpen(true)} />
      <LmsSection onOpenRegister={() => setIsRegisterOpen(true)} />
      <CooperationSection />
      <ContactSection />
    </PublicLayout>
  );
}
