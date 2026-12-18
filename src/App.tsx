/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AssessmentCatalogSection } from './components/AssessmentCatalogSection';
import { AssessmentShellModal } from './components/AssessmentShellModal';
import { DeveloperWorkbench } from './components/DeveloperWorkbench';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MethodologySection } from './components/MethodologySection';
import { ReportFrameworkSection } from './components/ReportFrameworkSection';
import { INITIAL_ASSESSMENT_MODULES } from './data/frameworkCatalog';
import { AgeBandId, AssessmentModule, WorkspaceView } from './types';

const STORAGE_KEY = 'chuuhe_assessment_modules_v1';

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('frontstage');
  const [developerInitialTab, setDeveloperInitialTab] = useState<'authoring' | 'api' | 'contract'>(
    'authoring'
  );
  const [openNewModuleForm, setOpenNewModuleForm] = useState(false);

  const [selectedAgeBand, setSelectedAgeBand] = useState<AgeBandId>('all');
  const [activeShellModule, setActiveShellModule] = useState<AssessmentModule | null>(null);

  const [modules, setModules] = useState<AssessmentModule[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AssessmentModule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default framework slots
    }
    return INITIAL_ASSESSMENT_MODULES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
    } catch {
      // Ignore storage quota errors
    }
  }, [modules]);

  const handleNavigateSection = (sectionId: string) => {
    if (activeView !== 'frontstage') {
      setActiveView('frontstage');
      setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenDeveloper = (
    tab: 'authoring' | 'api' | 'contract' = 'authoring',
    openCreate = false
  ) => {
    setDeveloperInitialTab(tab);
    setOpenNewModuleForm(openCreate);
    setActiveView('developer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddModule = (created: AssessmentModule) => {
    setModules((prev) => [...prev, created]);
  };

  const handleUpdateModule = (updated: AssessmentModule) => {
    setModules((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleDeleteModule = (moduleId: string) => {
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const handleResetModules = () => {
    setModules(INITIAL_ASSESSMENT_MODULES);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#1B241F]">
      <Header
        activeView={activeView}
        onNavigateSection={handleNavigateSection}
        onSwitchView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {activeView === 'frontstage' ? (
        <>
          <main className="flex-1">
            <HeroSection
              onExploreAssessments={() => handleNavigateSection('assessments')}
              onOpenDeveloper={() => handleOpenDeveloper('authoring', false)}
            />

            <AssessmentCatalogSection
              modules={modules}
              selectedAgeBand={selectedAgeBand}
              onSelectAgeBand={setSelectedAgeBand}
              onOpenModuleShell={(mod) => setActiveShellModule(mod)}
              onOpenAddProjectWindow={() => handleOpenDeveloper('authoring', true)}
            />

            <ReportFrameworkSection
              onOpenApiWorkbench={() => handleOpenDeveloper('api', false)}
            />

            <MethodologySection />
          </main>

          <Footer
            onNavigateSection={handleNavigateSection}
            onOpenDeveloper={() => handleOpenDeveloper('authoring', false)}
          />
        </>
      ) : (
        <DeveloperWorkbench
          modules={modules}
          initialTab={developerInitialTab}
          openNewModuleForm={openNewModuleForm}
          onConsumeNewModuleFlag={() => setOpenNewModuleForm(false)}
          onAddModule={handleAddModule}
          onUpdateModule={handleUpdateModule}
          onDeleteModule={handleDeleteModule}
          onResetModules={handleResetModules}
          onPreviewInFrontstage={() => handleNavigateSection('assessments')}
        />
      )}

      <AssessmentShellModal
        module={activeShellModule}
        onClose={() => setActiveShellModule(null)}
        onGoToDeveloper={() => handleOpenDeveloper('authoring', false)}
      />
    </div>
  );
}
