import { useEffect, useState } from 'react';
import PublicLayout from '../../layouts/PublicLayout';
import HeroSlider from '../../components/public/home/HeroSlider';
import NewsTicker from '../../components/public/home/NewsTicker';
import LanguageTrainingSection from '../../components/public/home/LanguageTrainingSection';
import StudyAbroadSection from '../../components/public/home/StudyAbroadSection';
import VocationalCenterSection from '../../components/public/home/VocationalCenterSection';
import HeroSection from '../../components/public/home/HeroSection'
import NewsSection from '../../components/public/home/NewsSection';
import FieldsSection from '../../components/public/home/FieldsSection';
import UnitsSection from '../../components/public/home/UnitsSection';
import PartnersMarquee from '../../components/public/home/PartnersMarquee';
import TrainingSection from '../../components/public/home/TrainingSection';
import LmsSection from '../../components/public/home/LmsSection';
import CooperationSection from '../../components/public/home/CooperationSection';
import DigitalLibrarySection from '../../components/public/home/DigitalLibrarySection';
import ContactSection from '../../components/public/home/ContactSection';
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

  const openRegister = () => setIsRegisterOpen(true);

  return (
    <PublicLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={handleSearchSubmit}
      isRegisterOpen={isRegisterOpen}
      onOpenRegister={openRegister}
      onCloseRegister={() => setIsRegisterOpen(false)}
    >
      {/* <HeroSlider onOpenRegister={openRegister} /> */}
      <HeroSection  />
      <NewsTicker />
      <NewsSection posts={posts} loading={loading} />
      <FieldsSection />
      <PartnersMarquee />
      <UnitsSection departments={departments} />
      <LanguageTrainingSection onOpenRegister={openRegister} />
      <StudyAbroadSection onOpenRegister={openRegister} />
      <VocationalCenterSection onOpenRegister={openRegister} />
      <DigitalLibrarySection />
      <TrainingSection onOpenRegister={openRegister} />
      <LmsSection onOpenRegister={openRegister} />
      <CooperationSection />
      <ContactSection />
    </PublicLayout>
  );
}