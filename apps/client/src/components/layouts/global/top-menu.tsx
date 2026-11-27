import {
  Group,
  Menu,
  Text,
  useMantineColorScheme,
} from "@mantine/core";
import { ChevronDown, ChevronsUpDown } from "lucide-react";
import {
  IconBrightnessFilled,
  IconBrush,
  IconCheck,
  IconDeviceDesktop,
  IconLogout,
  IconMoon,
  IconSettings,
  IconSun,
  IconUser,
  IconUserCircle,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { getSpaceUrl, getUserProfileUrl } from "@/lib/config.ts";
import { useHasFeature } from "@/ee/hooks/use-feature";
import { Feature } from "@/ee/features";
import { usePersonalSpaceQuery } from "@/ee/personal-space/queries/personal-space-query";
import CreatePersonalSpaceModal from "@/ee/personal-space/components/create-personal-space-modal";
import { useAtom } from "jotai";
import { currentUserAtom } from "@/features/user/atoms/current-user-atom.ts";
import { Link } from "react-router-dom";
import APP_ROUTE from "@/lib/app-route.ts";
import useAuth from "@/features/auth/hooks/use-auth.ts";
import { CustomAvatar } from "@/components/ui/custom-avatar.tsx";
import { useTranslation } from "react-i18next";
import { AvatarIconType } from "@/features/attachments/types/attachment.types.ts";

export default function TopMenu() {
  const { t } = useTranslation();
  const [currentUser] = useAtom(currentUserAtom);
  const { logout } = useAuth();
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  const user = currentUser?.user;
  const workspace = currentUser?.workspace;

  const hasPersonalSpaces = useHasFeature(Feature.PERSONAL_SPACES);
  const settingEnabled = workspace?.settings?.spaces?.allowPersonal === true;
  const { data: personalSpace } = usePersonalSpaceQuery(hasPersonalSpaces);
  const [
    createOpened,
    { open: openCreate, close: closeCreate },
  ] = useDisclosure(false);

  if (!user || !workspace) {
    return <></>;
  }

  return (
    <>
    <Menu width={260} position="top-start" offset={6} shadow={"lg"}>
      <Menu.Target>
        <button
          type="button"
          aria-label={t("Account menu")}
          className="group/acct flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-1.5 text-left transition-colors outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CustomAvatar avatarUrl={user.avatarUrl} name={user.name} size={28} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13px] leading-[17px] font-semibold text-foreground">
              {user.name}
            </span>
            <span className="truncate text-[11.5px] leading-4 text-faint capitalize">
              {t(user.role)}
            </span>
          </span>
          <ChevronsUpDown
            size={14}
            className="shrink-0 text-faint group-hover/acct:text-muted-foreground"
          />
        </button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item component={Link} to={getUserProfileUrl(user.id)}>
          <Group wrap={"nowrap"}>
            <CustomAvatar
              size={"sm"}
              avatarUrl={user.avatarUrl}
              name={user.name}
            />

            <div style={{ width: 190 }}>
              <Text size="sm" fw={500} lineClamp={1}>
                {user.name}
              </Text>
              <Text size="xs" c="dimmed" truncate="end">
                {user.email}
              </Text>
            </div>
          </Group>
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item
          component={Link}
          to={APP_ROUTE.SETTINGS.ACCOUNT.PROFILE}
          leftSection={<IconUserCircle size={16} />}
        >
          {t("My profile")}
        </Menu.Item>

        <Menu.Item
          component={Link}
          to={APP_ROUTE.SETTINGS.ACCOUNT.PREFERENCES}
          leftSection={<IconBrush size={16} />}
        >
          {t("My preferences")}
        </Menu.Item>

        {personalSpace ? (
          <Menu.Item
            component={Link}
            to={getSpaceUrl(personalSpace.slug)}
            leftSection={<IconUser size={16} />}
          >
            {t("Personal space")}
          </Menu.Item>
        ) : (
          hasPersonalSpaces &&
          settingEnabled && (
            <Menu.Item
              onClick={openCreate}
              leftSection={<IconUser size={16} />}
            >
              {t("Create personal space")}
            </Menu.Item>
          )
        )}

        <Menu.Sub>
          <Menu.Sub.Target>
            <Menu.Sub.Item leftSection={<IconBrightnessFilled size={16} />}>
              {t("Theme")}
            </Menu.Sub.Item>
          </Menu.Sub.Target>

          <Menu.Sub.Dropdown>
            <Menu.Item
              onClick={() => setColorScheme("light")}
              leftSection={<IconSun size={16} />}
              rightSection={
                colorScheme === "light" ? <IconCheck size={16} /> : null
              }
            >
              {t("Light")}
            </Menu.Item>
            <Menu.Item
              onClick={() => setColorScheme("dark")}
              leftSection={<IconMoon size={16} />}
              rightSection={
                colorScheme === "dark" ? <IconCheck size={16} /> : null
              }
            >
              {t("Dark")}
            </Menu.Item>
            <Menu.Item
              onClick={() => setColorScheme("auto")}
              leftSection={<IconDeviceDesktop size={16} />}
              rightSection={
                colorScheme === "auto" ? <IconCheck size={16} /> : null
              }
            >
              {t("System settings")}
            </Menu.Item>
          </Menu.Sub.Dropdown>
        </Menu.Sub>

        <Menu.Divider />

        <Menu.Item onClick={logout} leftSection={<IconLogout size={16} />}>
          {t("Logout")}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>

      <CreatePersonalSpaceModal opened={createOpened} onClose={closeCreate} />
    </>
  );
}

/** Workspace card at the top of the sidebar. */
export function WorkspaceMenu({ onAddMembers }: { onAddMembers?: () => void }) {
  const { t } = useTranslation();
  const [currentUser] = useAtom(currentUserAtom);
  const workspace = currentUser?.workspace;
  const isAdmin = ["owner", "admin"].includes(currentUser?.user?.role ?? "");
  if (!workspace) return null;
  const host = window.location.host;

  return (
    <Menu
      width="target"
      position="bottom-start"
      offset={6}
      shadow={"lg"}
      styles={{ dropdown: { minWidth: 240 } }}
    >
      <Menu.Target>
        <button
          type="button"
          className="group/ws flex h-9 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border border-subtle bg-canvas py-0 pr-2 pl-1.5 text-left shadow-xs transition-[border-color,box-shadow] outline-none hover:border-strong hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring/40 aria-expanded:border-strong dark:bg-raised"
        >
          <CustomAvatar
            avatarUrl={workspace.logo}
            name={workspace.name}
            variant="filled"
            size={24}
            radius={7}
            type={AvatarIconType.WORKSPACE_ICON}
          />
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-foreground">
            {workspace.name}
          </span>
          <ChevronDown
            size={14}
            className="shrink-0 text-faint transition-transform group-hover/ws:text-muted-foreground group-aria-expanded/ws:rotate-180"
          />
        </button>
      </Menu.Target>
      <Menu.Dropdown>
        <div className="flex items-center gap-2.5 px-2.5 pt-2 pb-2.5">
          <CustomAvatar
            avatarUrl={workspace.logo}
            name={workspace.name}
            variant="filled"
            size={32}
            radius={8}
            type={AvatarIconType.WORKSPACE_ICON}
          />
          <div className="min-w-0">
            <div className="truncate text-[13.5px] font-semibold text-foreground">
              {workspace.name}
            </div>
            <div className="truncate text-[11.5px] text-faint">{host}</div>
          </div>
        </div>
        <Menu.Divider />
        <Menu.Item
          component={Link}
          to={APP_ROUTE.SETTINGS.WORKSPACE.GENERAL}
          leftSection={<IconSettings size={16} />}
        >
          {t("Workspace settings")}
        </Menu.Item>
        <Menu.Item
          component={Link}
          to={APP_ROUTE.SETTINGS.WORKSPACE.MEMBERS}
          leftSection={<IconUsers size={16} />}
        >
          {t("Members & groups")}
        </Menu.Item>
        {isAdmin && onAddMembers && (
          <Menu.Item
            onClick={onAddMembers}
            leftSection={<IconUserPlus size={16} />}
          >
            {t("Add members")}
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
