import {
  Button,
  CopyButton,
  Modal,
  PasswordInput,
  Select,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { z } from "zod/v4";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Copy, KeyRound, Link2, UserPlus, Wand2 } from "lucide-react";
import { PageListTabs } from "@/components/common/page-list";
import { MultiGroupSelect } from "@/features/group/components/multi-group-select.tsx";
import { WorkspaceInviteForm } from "@/features/workspace/components/members/components/workspace-invite-form.tsx";
import { useCreateMemberMutation } from "@/features/workspace/queries/workspace-query.ts";
import { userRoleData } from "@/features/workspace/types/user-role-data.ts";
import { generatePassword } from "@/features/workspace/utils/generate-password.ts";
import { UserRole } from "@/lib/types.ts";
import { getAppUrl } from "@/lib/config.ts";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.email(),
  password: z.string().min(8).max(100),
  role: z.string(),
});
type FormValues = z.infer<typeof schema>;

interface Created {
  name: string;
  email: string;
  password: string;
}

interface Props {
  opened: boolean;
  onClose: () => void;
}

/**
 * Add people to the workspace: either create the account directly
 * (admin picks the password, nothing is emailed) or create an invite link.
 */
export function AddMembersModal({ opened, onClose }: Props) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"create" | "invite">("create");
  const [created, setCreated] = useState<Created | null>(null);

  const close = () => {
    setCreated(null);
    setMode("create");
    onClose();
  };

  return (
    <Modal
      size={480}
      opened={opened}
      onClose={close}
      title={created ? t("Member added") : t("Add members")}
      centered
    >
      {created ? (
        <CreatedView
          created={created}
          onAnother={() => setCreated(null)}
          onDone={close}
        />
      ) : (
        <>
          <PageListTabs
            className="mb-4 w-full [&>button]:flex-1 [&>button]:justify-center"
            value={mode}
            onChange={(v) => setMode(v as "create" | "invite")}
            tabs={[
              { value: "create", label: t("Create account"), icon: <KeyRound /> },
              { value: "invite", label: t("Invite link"), icon: <Link2 /> },
            ]}
          />
          {mode === "create" ? (
            <CreateMemberForm onCreated={setCreated} />
          ) : (
            <>
              <p className="mt-0 mb-1 text-[12.5px] leading-5 text-faint">
                {t(
                  "Creates an invite. Copy its link from Members → Invites and send it yourself; they pick their own password.",
                )}
              </p>
              <WorkspaceInviteForm onClose={close} />
            </>
          )}
        </>
      )}
    </Modal>
  );
}

function CreateMemberForm({ onCreated }: { onCreated: (c: Created) => void }) {
  const { t } = useTranslation();
  const mutation = useCreateMemberMutation();
  const [groupIds, setGroupIds] = useState<string[]>([]);

  const form = useForm<FormValues>({
    validate: zod4Resolver(schema),
    initialValues: {
      name: "",
      email: "",
      password: generatePassword(),
      role: UserRole.MEMBER,
    },
  });

  async function submit(values: FormValues) {
    await mutation.mutateAsync({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role.toLowerCase(),
      groupIds,
    });
    onCreated({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
    });
  }

  return (
    <form onSubmit={form.onSubmit(submit)} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <TextInput
          label={t("Name")}
          placeholder={t("Jane Cooper")}
          data-autofocus
          autoComplete="off"
          data-1p-ignore
          {...form.getInputProps("name")}
        />
        <TextInput
          label={t("Email")}
          placeholder="jane@company.com"
          autoComplete="off"
          data-1p-ignore
          {...form.getInputProps("email")}
        />
      </div>

      <div>
        <div className="flex items-end gap-1.5">
          <PasswordInput
            className="flex-1"
            label={t("Password")}
            autoComplete="new-password"
            data-1p-ignore
            visibilityToggleButtonProps={{
              "aria-label": t("Toggle password visibility"),
            }}
            {...form.getInputProps("password")}
            error={undefined}
          />
          <Button
            variant="default"
            px={10}
            onClick={() => form.setFieldValue("password", generatePassword())}
            title={t("Generate password")}
            aria-label={t("Generate password")}
          >
            <Wand2 size={15} />
          </Button>
        </div>
        <p
          className={`mt-1 mb-0 text-[12px] ${form.errors.password ? "text-[var(--mantine-color-error)]" : "text-faint"}`}
        >
          {form.errors.password
            ? t("Minimum 8 characters")
            : t("They can change it later in Settings → Account.")}
        </p>
      </div>

      <Select
        label={t("Role")}
        data={userRoleData
          .filter((r) => r.value !== UserRole.OWNER)
          .map((r) => ({
            value: r.value,
            label: t(r.label),
          }))}
        allowDeselect={false}
        checkIconPosition="right"
        {...form.getInputProps("role")}
      />

      <MultiGroupSelect
        label={t("Add to groups")}
        description={t("Optional. Gives access to the spaces these groups can see.")}
        onChange={setGroupIds}
      />

      <div className="mt-1 flex justify-end">
        <Button
          type="submit"
          loading={mutation.isPending}
          leftSection={<UserPlus size={15} />}
        >
          {t("Create member")}
        </Button>
      </div>
    </form>
  );
}

function CreatedView({
  created,
  onAnother,
  onDone,
}: {
  created: Created;
  onAnother: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const url = getAppUrl();
  const details = `${t("Docmost login")}\n${url}\n${t("Email")}: ${created.email}\n${t("Password")}: ${created.password}`;

  const rows: [string, string][] = [
    [t("Login URL"), url],
    [t("Email"), created.email],
    [t("Password"), created.password],
  ];

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-[13.5px] leading-5 text-muted-foreground">
        {t(
          "{{name}} can sign in now. Send them these details — this is the only time the password is shown.",
          { name: created.name },
        )}
      </p>

      <div className="overflow-hidden rounded-lg border border-subtle bg-raised">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center gap-3 border-b border-subtle px-3 py-2 last:border-b-0"
          >
            <span className="w-20 shrink-0 text-[12px] text-faint">{label}</span>
            <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-foreground">
              {value}
            </span>
            <CopyButton value={value}>
              {({ copied, copy }) => (
                <button
                  type="button"
                  onClick={copy}
                  aria-label={t("Copy")}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-faint hover:bg-hover hover:text-foreground"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </button>
              )}
            </CopyButton>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button variant="subtle" color="gray" onClick={onAnother}>
          {t("Add another")}
        </Button>
        <div className="flex gap-2">
          <CopyButton value={details}>
            {({ copied, copy }) => (
              <Button
                variant="default"
                onClick={copy}
                leftSection={copied ? <Check size={14} /> : <Copy size={14} />}
              >
                {copied ? t("Copied") : t("Copy all")}
              </Button>
            )}
          </CopyButton>
          <Button onClick={onDone}>{t("Done")}</Button>
        </div>
      </div>
    </div>
  );
}
