import { ActionIcon, AppShell, Text } from '@mantine/core';
import './App.css';
import { useDisclosure } from '@mantine/hooks';
import type { IconBaseProps } from 'node_modules/react-icons/lib/iconBase';
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs';
import Header from './components/Header';
import { useThemeColors } from './useThemeColors';
import { SideToggle } from '@/components/SideToggle';

function App() {
  const [leftOpen, { toggle: toggleLeft }] = useDisclosure(true);
  const [rightOpen, { toggle: toggleRight }] = useDisclosure(true);
  const colors = useThemeColors();

  const actionIcons: IconBaseProps = {
    size: 18,
    stroke: '1.5',
    color: '#4a5568',
  };

  const handleClose = () => {
    // handle close app feature
    return;
  };

  return (
    <AppShell
      header={{ height: 52 }}
      transitionDuration={400}
      transitionTimingFunction="linear"
      navbar={{
        width: 300,
        breakpoint: 'sm',
        collapsed: { mobile: !leftOpen, desktop: !leftOpen },
      }}
      aside={{
        width: 300,
        breakpoint: 'sm',
        collapsed: { mobile: !rightOpen, desktop: !rightOpen },
      }}
      styles={{
        main: {
          backgroundColor: colors.background,
          color: colors.text,
        },
        navbar: {
          backgroundColor: colors.surface,
        },
        aside: {
          backgroundColor: colors.surface,
        },
      }}
    >
      <Header
        leftOpen={leftOpen}
        toggleLeft={toggleLeft}
        rightOpen={rightOpen}
        toggleRight={toggleRight}
      />
      <AppShell.Navbar>
        <div style={{ position: 'relative', height: '100%' }}>
          <Text>Navbar Content</Text>
          <Text>Navbar Content</Text>
          <Text>Navbar Content</Text>
          <SideToggle ariaLabel="radar icon" toggle={toggleLeft} side="left">
            {leftOpen ? (
              <BsChevronLeft size={10} stroke="1.5" color="#4a5568" />
            ) : (
              <BsChevronRight size={10} stroke="1.5" color="#4a5568" />
            )}
          </SideToggle>
        </div>
      </AppShell.Navbar>
      <AppShell.Main>
        <Text>Radar HUD</Text>
      </AppShell.Main>
      <AppShell.Aside>
        <div style={{ position: 'relative', height: '100%' }}>
          <Text>Aside Content</Text>
          <Text>Aside Content</Text>
          <Text>Aside Content</Text>

          <SideToggle ariaLabel="radar icon" toggle={toggleRight} side="right">
            {rightOpen ? (
              <BsChevronRight size={10} stroke="1.5" color="#4a5568" />
            ) : (
              <BsChevronLeft size={10} stroke="1.5" color="#4a5568" />
            )}
          </SideToggle>
        </div>
      </AppShell.Aside>
    </AppShell>
  );
}

export default App;
