import {
  ActionIcon,
  Button,
  CopyButton,
  Group,
  Modal,
  PasswordInput,
  Text,
  Tooltip,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { z } from "zod/v4";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { generatePassword } from "@/features/workspace/utils/generate-password.ts";
import { useResetMemberPasswordMutation } from "@/features/workspace/queries/workspace-query.ts";

const formSchema = z.object({
  newPassword: z.string().min(8),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  opened: boolean;
  onClose: () => void;
  userId: string;
  name: string;
}

export default function ResetMemberPasswordModal({
  opened,
  onClose,
  userId,
  name,
}: Props) {
  const { t } = useTranslation();
  const resetMutation = useResetMemberPasswordMutation();

  const form = useForm<FormValues>({
    validate: zod4Resolver(formSchema),
    initialValues: { newPassword: "" },
  });

  const handleClose = () => {
    form.reset();
    onClose();
  };

  async function handleSubmit(data: FormValues) {
    await resetMutation.mutateAsync({
      userId,
      newPassword: data.newPassword,
    });
    handleClose();
  }

  const password = form.values.newPassword;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={t("Reset password for {{name}}", { name })}
      centered
    >
      <Text size="sm" mb="md">
        {t(
          "Set a new password and share it with the member. They will be logged out everywhere and can change it later in their account settings.",
        )}
      </Text>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Group align="flex-end" gap="xs" wrap="nowrap">
          <PasswordInput
            style={{ flex: 1 }}
            label={t("New password")}
            description={t("Minimum 8 characters")}
            variant="filled"
            data-autofocus
            autoComplete="new-password"
            visibilityToggleButtonProps={{
              "aria-label": t("Toggle password visibility"),
              "aria-hidden": false,
              tabIndex: 0,
            }}
            {...form.getInputProps("newPassword")}
          />
          <CopyButton value={password}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? t("Copied") : t("Copy")} withArrow>
                <ActionIcon
                  variant="default"
                  size="lg"
                  onClick={copy}
                  disabled={!password}
                  aria-label={t("Copy")}
                >
                  {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </Group>

        <Group justify="space-between" mt="lg">
          <Button
            variant="subtle"
            onClick={() => form.setFieldValue("newPassword", generatePassword())}
          >
            {t("Generate password")}
          </Button>
          <Button type="submit" loading={resetMutation.isPending}>
            {t("Reset password")}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}
