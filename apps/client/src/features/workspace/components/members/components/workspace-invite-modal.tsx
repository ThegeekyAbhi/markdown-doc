import { Button } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useTranslation } from "react-i18next";
import { UserPlus } from "lucide-react";
import { AddMembersModal } from "./add-members-modal";

export default function WorkspaceInviteModal() {
  const { t } = useTranslation();
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Button onClick={open} leftSection={<UserPlus size={15} />}>
        {t("Add members")}
      </Button>
      <AddMembersModal opened={opened} onClose={close} />
    </>
  );
}
