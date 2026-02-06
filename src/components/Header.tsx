import {
  ActionIcon,
  AppShell,
  CloseButton,
  Divider,
  Flex,
  Group,
  Text,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import type { IconBaseProps } from 'node_modules/react-icons/lib/iconBase';
import {
  BsLayoutSidebar,
  BsLayoutSidebarInset,
  BsLayoutSidebarInsetReverse,
  BsLayoutSidebarReverse,
  BsList,
  BsMoon,
  BsSun,
} from 'react-icons/bs';
import Logo from '@/Logo';

interface HeaderProps {
  leftOpen: boolean;
  toggleLeft: () => void;
  rightOpen: boolean;
  toggleRight: () => void;
}

function Header({ leftOpen, toggleLeft, rightOpen, toggleRight }: HeaderProps) {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const theme = useMantineTheme();
  const colors = colorScheme === 'dark' ? theme.other.dark : theme.other.light;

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
    <AppShell.Header>
      <Flex justify={'space-between'} h="100%">
        <Group justify="left" ml="xs" gap="xs">
          <ActionIcon
            variant="outline"
            color={colors.border}
            aria-label="menu"
            m="sm"
          >
            <BsList />
          </ActionIcon>
          <Logo />
          <Text>Adacel</Text>
          <Divider orientation="vertical" size={1} style={{ height: '20px', alignSelf: 'center' }} />
          <Text>Scenario Quick Preview</Text>
        </Group>
        <Group justify="right" gap="xs">
          <ActionIcon onClick={toggleLeft} variant="light">
            {leftOpen ? (
              <BsLayoutSidebarInsetReverse {...actionIcons} />
            ) : (
              <BsLayoutSidebarReverse {...actionIcons} />
            )}
          </ActionIcon>
          <ActionIcon
            onClick={toggleRight}
            variant="light"
            aria-label="toggle right aside"
          >
            {rightOpen ? (
              <BsLayoutSidebarInset {...actionIcons} />
            ) : (
              <BsLayoutSidebar {...actionIcons} />
            )}
          </ActionIcon>
          <ActionIcon
            onClick={toggleColorScheme}
            variant="transparent"
            aria-label="toggle color scheme"
          >
            {colorScheme === 'dark' ? (
              <BsSun size={18} {...actionIcons} />
            ) : (
              <BsMoon size={18} {...actionIcons} />
            )}
          </ActionIcon>
          <CloseButton
            onClick={handleClose}
            aria-label="close the application"
          />
        </Group>
      </Flex>
    </AppShell.Header>
  );
}

export default Header;
