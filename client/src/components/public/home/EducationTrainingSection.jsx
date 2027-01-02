import LanguageTrainingSection from './LanguageTrainingSection';
import StudyAbroadSection from './StudyAbroadSection';
import VocationalCenterSection from './VocationalCenterSection';

export default function EducationTrainingSection({ onOpenRegister, onOpenPlacementTest }) {
  return (
    <>
      <LanguageTrainingSection
        onOpenRegister={onOpenRegister}
        onOpenPlacementTest={onOpenPlacementTest}
      />
      <StudyAbroadSection onOpenRegister={onOpenRegister} />
      <VocationalCenterSection onOpenRegister={onOpenRegister} />
    </>
  );
}